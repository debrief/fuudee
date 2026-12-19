"""Leaves out of a pull request's site preview the blog posts it does not add or change.

    python scripts/trim_preview_blog.py <site docs folder> <published site URL> <changed file>...

Run by .github/workflows/preview.yml on the preview's own checkout, before the
site is built, never on the published site. Every preview used to carry the
whole blog, its screenshots about 29 MB of a 49 MB preview, and previews are
kept, so GitHub Pages' 1 GB filled up. Now a preview keeps:

- the posts the pull request adds or changes, and any post showing an image or
  file it adds or changes;
- the images and files those posts use, found by their paths in the posts;
- a line on the blog's index saying the other posts are on the published blog.

A kept post's link to a post left out goes to that post on the published site,
so the strict build still finds every link. The changed files are the
repository paths `git diff --name-only` gives (site/docs/...).
"""

import re
import sys
from pathlib import Path

POSTS = "blog/posts"
ASSETS = ("images", "files")
LINK = re.compile(r"\]\(((?:\.\./)*)((?:\d{4}-\d{2}-\d{2}-)[^)#\s]+\.md)(#[^)\s]*)?\)")
FRONT = re.compile(r"^---\n(.*?)\n---\n", re.S)


def _front(text: str) -> dict[str, str]:
    match = FRONT.match(text)
    fields: dict[str, str] = {}
    if match:
        for line in match.group(1).splitlines():
            key, _, value = line.partition(":")
            fields[key.strip()] = value.strip()
    return fields


def published_url(post: Path, site_url: str) -> str:
    """A post's address on the published blog: blog/YYYY/MM/DD/slug/ (post_url_format)."""
    fields = _front(post.read_text(encoding="utf-8"))
    year, month, day = fields["date"][:10].split("-")
    return f"{site_url.rstrip('/')}/blog/{year}/{month}/{day}/{fields['slug']}/"


def trim(docs: Path, site_url: str, changed: list[str]) -> dict[str, list[str]]:
    """Removes what the preview does not need from `docs`; says what it kept and removed."""
    posts_dir = docs / POSTS
    changed_here = {c.removeprefix("site/docs/") for c in changed}
    posts = sorted(posts_dir.glob("*.md"))
    assets = sorted(
        p
        for name in ASSETS
        if (posts_dir / name).is_dir()
        for p in (posts_dir / name).rglob("*")
        if p.is_file()
    )

    def rel(path: Path) -> str:
        return path.relative_to(docs).as_posix()

    changed_assets = [a for a in assets if rel(a) in changed_here]
    kept = [
        p
        for p in posts
        if rel(p) in changed_here
        or any(
            a.relative_to(posts_dir).as_posix() in p.read_text(encoding="utf-8")
            for a in changed_assets
        )
    ]
    left_out = [p for p in posts if p not in kept]
    texts = {p: p.read_text(encoding="utf-8") for p in kept}
    used = [
        a
        for a in assets
        if a in changed_assets
        or any(a.relative_to(posts_dir).as_posix() in t for t in texts.values())
    ]

    urls = {p.name: published_url(p, site_url) for p in left_out}
    for post, text in texts.items():

        def to_published(match: re.Match[str]) -> str:
            url = urls.get(Path(match.group(2)).name)
            if url is None:
                return match.group(0)
            return f"]({url}{match.group(3) or ''})"

        new = LINK.sub(to_published, text)
        if new != text:
            post.write_text(new, encoding="utf-8")

    for path in left_out + [a for a in assets if a not in used]:
        path.unlink()

    index = docs / "blog" / "index.md"
    note = (
        "\n\n*This preview carries only the posts its pull request adds or changes. "
        f"Every other post is on the [published blog]({site_url.rstrip('/')}/blog/).*\n"
    )
    index.write_text(index.read_text(encoding="utf-8").rstrip("\n") + note, encoding="utf-8")
    return {"kept": [rel(p) for p in kept], "left out": [rel(p) for p in left_out]}


def main(argv: list[str]) -> int:
    if len(argv) < 2:
        print(__doc__ or "", file=sys.stderr)
        return 2
    result = trim(Path(argv[0]), argv[1], argv[2:])
    kept, left_out = len(result["kept"]), len(result["left out"])
    print(f"Blog posts kept in the preview: {kept}; left out: {left_out}")
    for name in result["kept"]:
        print(f"  kept {name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
