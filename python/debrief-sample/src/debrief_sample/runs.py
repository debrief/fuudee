"""A simulated trial for importing a folder of runs (CAP-34 to CAP-38): one scenario,
its variables permuted, one REP file a run.

The barrier trial: RED ONE transits the exercise area, passing a point 1.5 nmi
north-west of its centre an hour into the run, while BLUE ONE patrols the centre.
Three courses for RED ONE, two speeds and four patrol patterns for BLUE ONE make 24
runs. Each file is titled by a ``;;TITLE:`` line naming the run and its variables,
gives the variables as values in ``;;VAR:`` lines (CAP-39), and has no ``;;MODE:``
line, so a folder import plots it over the ground, as a simulator's output is.
BLUE ONE's bow sonar cuts on RED ONE are ``;SENSOR:`` lines: it hears RED ONE
further off when RED ONE is faster, never in its baffles astern, and gains and
loses contact at random, so CPA and First detection differ by run (CAP-41,
CAP-42). All fiction.

Every random draw comes from a generator seeded from the seed and the run, so the
same seed gives the same files (SUB-20).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime
from itertools import product
from pathlib import Path

from debrief_kernel.geodesy import Position, TrackPath, destination
from debrief_kernel.time import from_epoch_ms, to_epoch_ms
from debrief_kernel.units import Quantity, normalise_bearing
from debrief_sample.builder import DEFAULT_SEED
from debrief_sample.exercise import AREA, Leg, Platform
from debrief_sample.synth import (
    Bearing,
    Fix,
    SonarModel,
    course_lookup,
    generator,
    rep_line,
    simulate,
    sonar_bearings,
)

TRIAL = "Barrier trial"
# A day of its own, after the exercise's two, so the runs never overlap a serial.
START_MS = to_epoch_ms(datetime(2023, 6, 17, 8, 0, tzinfo=UTC))
RUN_MINUTES = 120
CENTRE = ((AREA.west + AREA.east) / 2, (AREA.south + AREA.north) / 2)  # longitude, latitude

RED_COURSES_DEG = (200.0, 225.0, 250.0)
RED_SPEEDS_KN = (4.0, 8.0)
RED_DEPTH_M = 20.0
BLUE_SPEED_KN = 6.0
# BLUE ONE's bow sonar: RED ONE is louder, so heard further off, at its higher speed.
SONAR_NAME = "Bow sonar"
DETECTION_RANGE_NMI = {4.0: 2.0, 8.0: 3.5}


def sonar(red_speed_kn: float) -> SonarModel:
    return SonarModel(
        interval_ms=30_000,
        detection_range_m=DETECTION_RANGE_NMI[red_speed_kn] * 1852.0,
        baffle_half_angle_deg=40.0,
        p_gain=0.1,
        p_lose=0.02,
        bearing_sd_deg=1.5,
    )


# Where RED ONE is an hour in: off the patrol's centre, so how close it passes depends on the run.
RED_AIM = destination(Position(*CENTRE), Quantity(315.0, "deg"), Quantity(1.5 * 1852.0, "m"))


def _racetrack(first: float) -> tuple[Leg, ...]:
    """Out and back across the centre, 20 minutes a leg, starting and ending half a leg."""
    back = normalise_bearing(first + 180.0)
    middle = [Leg(20, course, BLUE_SPEED_KN) for course in (back, first) * 3][:5]
    return (Leg(10, first, BLUE_SPEED_KN), *middle, Leg(10, first, BLUE_SPEED_KN))


# Each pattern: its name in the title, and its legs.
PATROLS: dict[str, tuple[Leg, ...]] = {
    "north-south racetrack": _racetrack(0.0),
    "east-west racetrack": _racetrack(90.0),
    "box": tuple(Leg(15, c, BLUE_SPEED_KN) for c in (0.0, 90.0, 180.0, 270.0) * 2),
    "drifting": (Leg(RUN_MINUTES, 45.0, 1.0),),
}


@dataclass(frozen=True)
class Run:
    number: int
    red_course_deg: float
    red_speed_kn: float
    patrol: str

    @property
    def file_name(self) -> str:
        return f"run-{self.number:02d}.rep"

    @property
    def variables(self) -> list[tuple[str, str]]:
        """The run's variables as its ;;VAR: lines give them (CAP-39)."""
        return [
            ("RED course", f"{self.red_course_deg:.0f}"),
            ("RED speed", f"{self.red_speed_kn:.0f}"),
            ("BLUE patrol", self.patrol),
        ]

    @property
    def title(self) -> str:
        return (
            f"{TRIAL}, run {self.number:02d}: RED ONE {self.red_course_deg:03.0f}° "
            f"at {self.red_speed_kn:.0f} kn, BLUE ONE {self.patrol}"
        )


RUNS: tuple[Run, ...] = tuple(
    Run(n, course, speed, patrol)
    for n, (course, speed, patrol) in enumerate(
        product(RED_COURSES_DEG, RED_SPEEDS_KN, PATROLS), start=1
    )
)


def _red(run: Run) -> Platform:
    """RED ONE on one course and speed throughout, passing the aim point an hour in."""
    back = normalise_bearing(run.red_course_deg + 180.0)
    start = destination(
        RED_AIM,
        Quantity(back, "deg"),
        Quantity(run.red_speed_kn * 1852.0, "m"),  # an hour's run
    )
    leg = Leg(RUN_MINUTES, run.red_course_deg, run.red_speed_kn, RED_DEPTH_M)
    return Platform("RED ONE", "@C", (start.longitude, start.latitude), (leg,), 10.0, "")


def _blue(run: Run) -> Platform:
    return Platform("BLUE ONE", "@A", CENTRE, PATROLS[run.patrol], 30.0, "")


def _sensor_line(cut: Bearing) -> str:
    """A ;SENSOR: line: BLUE ONE's bow sonar bearing, with no range."""
    instant = from_epoch_ms(cut.time_ms).astimezone(UTC)
    when = instant.strftime("%y%m%d %H%M%S") + f".{instant.microsecond // 1000:03d}"
    return f';SENSOR: {when} "BLUE ONE" @A NULL {cut.bearing_deg:05.1f} NULL "{SONAR_NAME}"'


def _cuts(run: Run, blue: list[Fix], red: list[Fix], seed: int) -> list[Bearing]:
    """BLUE ONE's bow sonar cuts on RED ONE, from the fixes the file holds."""
    blue_path = TrackPath([f.time_ms for f in blue], [f.position for f in blue])
    red_path = TrackPath([f.time_ms for f in red], [f.position for f in red])
    bearings, _ = sonar_bearings(
        blue_path,
        red_path,
        own_course=course_lookup(blue_path.times_ms, [f.course_deg for f in blue]),
        model=sonar(run.red_speed_kn),
        deaf_ms=[],
        rng=generator(seed, "runs", str(run.number), SONAR_NAME),
    )
    return bearings


def run_text(run: Run, seed: int = DEFAULT_SEED) -> str:
    """A run as the simulator writes it: its title and variables, then both platforms'
    fixes and BLUE ONE's sonar cuts in time order."""
    fixes: dict[str, list[Fix]] = {}
    lines = []
    for platform in (_blue(run), _red(run)):
        rng = generator(seed, "runs", str(run.number), platform.name)
        fixes[platform.name] = simulate(platform, START_MS, rng)
        lines += [
            (f.time_ms, platform.name, rep_line(platform.name, platform.symbology, f))
            for f in fixes[platform.name]
        ]
    lines += [
        (cut.time_ms, "~sonar", _sensor_line(cut))
        for cut in _cuts(run, fixes["BLUE ONE"], fixes["RED ONE"], seed)
    ]
    header = [
        f";;TITLE: {run.title}",
        *(f";;VAR: {name}={value}" for name, value in run.variables),
        f";; {TRIAL}: simulated run for the Debrief sample data, seed {seed}.",
        ";; Fiction: not a record of any real platform.",
    ]
    return "\n".join(header + [text for _, _, text in sorted(lines)]) + "\n"


def write_runs(out_dir: Path, seed: int = DEFAULT_SEED) -> list[Path]:
    """The trial's 24 runs, one REP file each, into out_dir (made if need be)."""
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for run in RUNS:
        path = out_dir / run.file_name
        path.write_text(run_text(run, seed), encoding="utf-8")
        written.append(path)
    return written
