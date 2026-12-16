/**
 * How a track is plotted: over the ground (OTG) or by dead reckoning (DR) (CAP-01). An imported
 * REP file's tracks are plotted as its ;;MODE: line says, and over the ground without one: nothing
 * is asked (CAP-36; product owner, 16 Dec 2026, replacing the question of 14 Oct 2026).
 */
export type PlottingMode = "otg" | "dr";

export const MODE_LABELS: Record<PlottingMode, string> = { otg: "Over the ground (OTG)", dr: "Dead reckoning (DR)" };
