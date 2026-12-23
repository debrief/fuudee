"""scripts/check_docs.py: the project documents are indexed, and what they link to and
cite is there (docs/engineering.md, section 9)."""

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
_spec = importlib.util.spec_from_file_location("check_docs", ROOT / "scripts/check_docs.py")
check_docs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(check_docs)

# Written in two parts, so the check of the repository does not read them as citations.
UNDEFINED = "SUB" + "-99"


def _problems(tmp_path: Path, **changed: str) -> list[str]:
    files = {
        "docs/README.md": "[SRD](srd.md) [P](panel-parity-srd.md) [B](plot-browser-srd.md)"
        " [Guide](engineering.md)\n",
        "docs/srd.md": "- **SUB-01** Times shall be in milliseconds.\n",
        "docs/panel-parity-srd.md": "- **PAR-01** Each panel shall have a model.\n",
        "docs/plot-browser-srd.md": "| BRW-01 | The browser shall be shared. |\n",
        "docs/engineering.md": "Run `scripts/check_docs.py`.\n",
        "CLAUDE.md": "Read [the guide](docs/engineering.md#1-shape).\n",
        "scripts/check_docs.py": "# SUB-01, BRW-01\n",
    } | changed
    for name, text in files.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    return check_docs.problems(tmp_path, list(files))


def test_this_repositorys_documents_hold():
    assert check_docs.problems(ROOT, check_docs.tracked(ROOT)) == []


def test_documents_that_hold_have_no_problems(tmp_path):
    assert _problems(tmp_path) == []


def test_a_document_missing_from_the_index(tmp_path):
    assert _problems(tmp_path, **{"docs/notes/new.md": "# New\n"}) == [
        "docs/notes/new.md: not listed in docs/README.md"
    ]


def test_a_link_to_a_file_that_is_not_there(tmp_path):
    assert _problems(tmp_path, **{"README.md": "[Gone](docs/gone.md)\n"}) == [
        "README.md: links to docs/gone.md, which is not there"
    ]


def test_a_requirement_nobody_defines(tmp_path):
    assert _problems(tmp_path, **{"a.py": f"# {UNDEFINED}\n"}) == [
        f"a.py: cites {UNDEFINED}, which no requirements document defines"
    ]


def test_a_requirement_defined_twice(tmp_path):
    changed = {"docs/srd.md": "- **SUB-01** Times shall be exact.\n- **SUB-01** Units too.\n"}
    assert _problems(tmp_path, **changed) == ["docs/srd.md: defines SUB-01 twice"]


def test_an_instruction_naming_a_file_that_moved(tmp_path):
    assert _problems(tmp_path, **{"CLAUDE.md": "Run `scripts/moved.py`.\n"}) == [
        "CLAUDE.md: names scripts/moved.py, which is not there"
    ]
