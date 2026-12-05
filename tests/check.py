"""Check static HTML, signed-off asset references and activity boundaries."""

from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://manan-2805.github.io/portfolio/"
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
PROJECTS = {"grocerygenie", "sheetmind", "spendwise", "todosphere"}


class Portfolio(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.elements = []
        self.stack = []
        self.comments = []

    def handle_starttag(self, tag, attrs):
        names = [key for key, _ in attrs]
        assert len(names) == len(set(names)), f"Duplicate attribute on {tag}"
        self.elements.append((tag, dict(attrs)))
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        assert self.stack and self.stack.pop() == tag, f"Unexpected </{tag}>"

    def handle_comment(self, data):
        self.comments.append(data)


def local_asset(reference):
    split = urlsplit(reference)
    assert not split.netloc and not split.scheme
    assert not split.path.startswith("/")
    path = (ROOT / split.path).resolve()
    assert path.is_relative_to(ROOT), f"Path escapes site: {reference}"
    assert path.is_file(), f"Missing asset: {reference}"
    return path


def check():
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    page = Portfolio()
    assert source.startswith("<!DOCTYPE html>")
    page.feed(source)
    page.close()
    assert not page.stack, f"Unclosed tags: {page.stack}"

    ids = [a["id"] for _, a in page.elements if "id" in a]
    assert len(ids) == len(set(ids)), "Duplicate IDs"
    elements = [tag for tag, _ in page.elements]
    assert [elements.count(tag) for tag in ("main", "h1", "nav")] == [1, 1, 1]
    order = [
        "top", "technology-title", "projects", "architecture", "pipeline",
        "skills", "experience", "journey", "experiments", "terminal", "contact",
    ]
    assert [item for item in ids if item in order] == order
    assert {a["data-project"] for _, a in page.elements if "data-project" in a} == PROJECTS

    optical_surfaces = {a["data-optical"] for _, a in page.elements if "data-optical" in a}
    assert optical_surfaces == {"navigation", "back-to-top"}
    maps = {path.stem for path in (ROOT / "assets" / "optics").glob("*.png")}
    assert maps == {"top-left", "top", "top-right", "left", "right", "bottom-left", "bottom", "bottom-right"}

    resources = set()
    for tag, attrs in page.elements:
        assert not any(key.startswith("on") or key == "style" for key in attrs)
        assert "data-project-media" not in attrs and tag not in {"video", "iframe", "object"}
        for attribute in ("aria-labelledby", "aria-describedby", "aria-controls"):
            assert set(attrs.get(attribute, "").split()) <= set(ids)
        if tag == "img":
            assert "alt" in attrs
            assert all(int(attrs.get(key, 0)) > 0 for key in ("width", "height"))
        for name in ("href", "src"):
            if name not in attrs:
                continue
            ref = attrs[name]
            url = urlsplit(ref)
            assert url.scheme in ("", "https", "mailto"), ref
            if tag == "a" and url.scheme:
                continue
            if tag == "link" and attrs.get("rel") == "canonical":
                continue
            if url.path:
                resources.add(local_asset(ref))
            assert not url.fragment or url.fragment in ids, ref
        for candidate in attrs.get("srcset", "").split(","):
            if candidate.strip():
                resources.add(local_asset(candidate.split()[0]))

    for style in (ROOT / "styles").glob("*.css"):
        for match in re.finditer(r"url\(['\"]?([^')\"]+)", style.read_text()):
            ref = match.group(1)
            assert not urlsplit(ref).scheme and not ref.startswith("/")
            target = (style.parent / ref).resolve()
            assert target.is_relative_to(ROOT) and target.is_file(), ref
            resources.add(target)

    for script in (ROOT / "scripts").rglob("*.js"):
        contents = script.read_text()
        assert not re.search(r"\b(?:eval|fetch)\s*\(|\binnerHTML\b", contents), script.name
        for path in re.findall(r"(?:from\s+|import\()'([^']+)'", contents):
            assert path.startswith("./") and (script.parent / path).is_file(), path
    assert sum("data-project-media" in comment for comment in page.comments) == 4
    assert sum("resume-link" in comment for comment in page.comments) == 1
    for project in PROJECTS:
        assert any(f"assets/projects/{project}/demo.webm" in comment for comment in page.comments)
    assert (ROOT / "assets/spendwise-dashboard.webp").is_file()

    meta = {a.get("property", a.get("name")): a.get("content") for tag, a in page.elements if tag == "meta"}
    canonical = [a["href"] for tag, a in page.elements if tag == "link" and a.get("rel") == "canonical"]
    assert canonical == [SITE] and meta["og:url"] == SITE
    assert meta["og:image"] == meta["twitter:image"] == SITE + "assets/social.jpg"
    assert meta["og:title"] == meta["twitter:title"]
    assert meta["og:image:alt"] and meta["twitter:image:alt"]
    policy = next(a["content"] for tag, a in page.elements if a.get("http-equiv") == "Content-Security-Policy")
    assert "default-src 'none'" in policy and "unsafe-" not in policy
    assert sum(path.stat().st_size for path in resources) < 230_000, "HTML asset budget exceeded"
    assert sum(path.stat().st_size for path in (ROOT / "scripts").rglob("*.js")) < 72_000
    print("Passed semantic structure, paths, metadata, CSP, asset budgets and inactive media checks.")


if __name__ == "__main__":
    check()
