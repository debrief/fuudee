"""Check the project documents against the repository (docs/engineering.md, section 9).

    uv run python scripts/check_docs.py

Fails, saying where, when:

- a document under docs/ is not listed in docs/README.md;
- a link from a Markdown file to another file in the repository leads nowhere
  (the site's own pages are checked by its strict build);
- a file cites a requirement that no requirements document defines, or one document
  defines a requirement twice (a supplement may restate one it amends);
- the engineering guide or CLAUDE.md names a file that is not there.

It cannot tell whether what a document says is still true: that is the pull request's
Documents box, and the owner's read-through.
"""

import re
import subprocess
import sys
from collections.abc import Iterable
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

INDEX = "docs/README.md"
REQUIREMENTS = ("docs/srd.md", "docs/panel-parity-srd.md", "docs/plot-browser-srd.md")
INSTRUCTIONS = ("docs/engineering.md", "CLAUDE.md")

_ID = r"(?:SUB|CAP|TL|DEV|PRN|NFR|EXT|SEC|DEP|OUT|CON|PAR|BRW)-\d{2}"
CITED = re.compile(rf"\b{_ID}\b")
DEFINED = re.compile(rf"^\s*[-|]\s*\**({_ID})\b")
LINK = re.compile(r"\]\(([^)#\s]+)(?:#[^)]*)?\)")
NAMED_FILE = re.compile(r"`([\w@.-]+/[\w./-]+\.(?:py|ts|mjs|yaml|yml|md|json|sh))`")


def tracked(root: Path) -> list[str]:
    """The repository's files, with new ones not yet committed."""
    command = ["git", "ls-files", "--cached", "--others", "--exclude-standard"]
    listed = subprocess.run(command, cwd=root, capture_output=True, text=True, check=True)
    return [name for name in listed.stdout.splitlines() if (root / name).is_file()]


def _links(root: Path, name: str) -> Iterable[tuple[str, Path]]:
    for target in LINK.findall((root / name).read_text(encoding="utf-8")):
        if not re.match(r"[a-z]+:", target):
            yield target, (root / name).parent / target


def problems(root: Path, files: list[str]) -> list[str]:
    found: list[str] = []

    indexed = {path.resolve() for _, path in _links(root, INDEX)}
    for name in files:
        if name.startswith("docs/") and name.endswith(".md") and name != INDEX:
            if (root / name).resolve() not in indexed:
                found.append(f"{name}: not listed in {INDEX}")

    for name in files:
        if name.endswith(".md") and not name.startswith("site/docs/"):
            for target, path in _links(root, name):
                if not path.exists():
                    found.append(f"{name}: links to {target}, which is not there")

    defined: set[str] = set()
    for name in REQUIREMENTS:
        here: set[str] = set()
        for line in (root / name).read_text(encoding="utf-8").splitlines():
            if match := DEFINED.match(line):
                if match[1] in here:
                    found.append(f"{name}: defines {match[1]} twice")
                here.add(match[1])
        defined |= here
    for name in files:
        try:
            text = (root / name).read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for cited in sorted(set(CITED.findall(text)) - defined):
            found.append(f"{name}: cites {cited}, which no requirements document defines")

    for name in INSTRUCTIONS:
        for path in NAMED_FILE.findall((root / name).read_text(encoding="utf-8")):
            if not any(file == path or file.endswith("/" + path) for file in files):
                found.append(f"{name}: names {path}, which is not there")

    return found


def main() -> int:
    found = problems(ROOT, tracked(ROOT))
    for line in found:
        print(line, file=sys.stderr)
    if found:
        print(
            f"\n{len(found)} found. How the documents are kept current: "
            "docs/engineering.md, section 9.",
            file=sys.stderr,
        )
        return 1
    print("The project documents are indexed, and their links and citations hold.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
