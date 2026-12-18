"""scripts/trim_preview_blog.py: a pull request's site preview keeps only the blog
posts it adds or changes, with their images, and links the rest to the published blog."""

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
_spec = importlib.util.spec_from_file_location(
    "trim_preview_blog", ROOT / "scripts/trim_preview_blog.py"
)
trim_preview_blog = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(trim_preview_blog)

SITE = "https://debrief.github.io/fuudee/"


def _post(docs: Path, name: str, slug: str, body: str) -> None:
    (docs / "blog/posts" / name).write_text(
        f"---\ndate: 2026-10-11\nslug: {slug}\n---\n\n# {slug}\n\n{body}\n", encoding="utf-8"
    )


def _docs(tmp_path: Path) -> Path:
    docs = tmp_path / "docs"
    (docs / "blog/posts/images/phase-1").mkdir(parents=True)
    (docs / "blog/posts/files").mkdir()
    (docs / "blog/index.md").write_text("# Blog\n", encoding="utf-8")
    _post(docs, "2026-10-11-old.md", "an-old-post", "![Old](images/phase-1/old.png)")
    _post(
        docs,
        "2026-10-12-new.md",
        "a-new-post",
        "![New](images/phase-1/new.png) See [the old one](2026-10-11-old.md#measuring)"
        " and [a log](files/log.docx).",
    )
    _post(
        docs, "2026-10-13-shows-a-new-image.md", "reuses", "![Changed](images/phase-1/changed.png)"
    )
    for name in ("old.png", "new.png", "changed.png"):
        (docs / "blog/posts/images/phase-1" / name).write_bytes(b"png")
    (docs / "blog/posts/files/log.docx").write_bytes(b"docx")
    return docs


def test_keeps_changed_posts_and_what_they_use(tmp_path: Path) -> None:
    docs = _docs(tmp_path)
    result = trim_preview_blog.trim(
        docs,
        SITE,
        [
            "site/docs/blog/posts/2026-10-12-new.md",
            "site/docs/blog/posts/images/phase-1/changed.png",
            "python/x.py",
        ],
    )
    assert result["kept"] == [
        "blog/posts/2026-10-12-new.md",
        "blog/posts/2026-10-13-shows-a-new-image.md",
    ]
    assert result["left out"] == ["blog/posts/2026-10-11-old.md"]
    posts = docs / "blog/posts"
    assert not (posts / "2026-10-11-old.md").exists()
    assert sorted(p.name for p in (posts / "images/phase-1").iterdir()) == [
        "changed.png",
        "new.png",
    ]
    assert (posts / "files/log.docx").exists()


def test_links_to_posts_left_out_go_to_the_published_blog(tmp_path: Path) -> None:
    docs = _docs(tmp_path)
    trim_preview_blog.trim(docs, SITE, ["site/docs/blog/posts/2026-10-12-new.md"])
    text = (docs / "blog/posts/2026-10-12-new.md").read_text(encoding="utf-8")
    assert "](https://debrief.github.io/fuudee/blog/2026/10/11/an-old-post/#measuring)" in text
    assert "[a log](files/log.docx)" in text
    assert "published blog" in (docs / "blog/index.md").read_text(encoding="utf-8")


def test_a_pull_request_without_a_post_keeps_none(tmp_path: Path) -> None:
    docs = _docs(tmp_path)
    result = trim_preview_blog.trim(docs, SITE, ["vscode/src/x.ts"])
    assert result["kept"] == []
    assert list((docs / "blog/posts").glob("*.md")) == []
    assert [p for p in (docs / "blog/posts").rglob("*") if p.is_file()] == []
