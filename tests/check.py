"""Check portfolio markup, local links, and required sharing metadata."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://manan-2805.github.io/portfolio/"
VOID = set(
    "area base br col embed hr img input link meta param source track wbr".split()
)


class Portfolio(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.elements = []
        self.stack = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.elements.append((tag, attrs))
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        assert self.stack and self.stack.pop() == tag, f"Unexpected </{tag}>"


def check():
    page = Portfolio()
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    assert source.startswith("<!doctype html>"), "Missing HTML doctype"
    page.feed(source)
    page.close()
    assert not page.stack, f"Unclosed tags: {page.stack}"

    ids = [a["id"] for _, a in page.elements if "id" in a]
    assert len(ids) == len(set(ids)), "Duplicate HTML IDs"
    tags = [tag for tag, _ in page.elements]
    assert tags.count("main") == tags.count("h1") == 1
    assert tags.count("details") == tags.count("summary") == 4
    assert {
        "top",
        "projects",
        "skills",
        "experience",
        "education",
        "experiments",
        "contact",
    } <= set(ids)

    for tag, attrs in page.elements:
        for attribute in ("aria-labelledby", "aria-describedby", "aria-controls"):
            assert set(attrs.get(attribute, "").split()) <= set(ids)
        if tag == "img":
            for attribute in ("alt", "width", "height"):
                assert attrs.get(attribute), f"Image lacks {attribute}"
        references = [attrs[key] for key in ("href", "src") if key in attrs]
        references += [
            item.split()[0]
            for item in attrs.get("srcset", "").split(",")
            if item.strip()
        ]
        for ref in references:
            url = urlsplit(ref)
            assert url.scheme in ("", "https", "mailto"), (
                f"Unexpected URL scheme in {ref}"
            )
            if (
                tag in {"img", "script"}
                or tag == "link"
                and attrs.get("rel") != "canonical"
            ):
                assert not url.netloc and not url.scheme, f"External resource: {ref}"
            if not url.netloc and not url.scheme:
                path = (ROOT / url.path).resolve()
                assert path.is_relative_to(ROOT), f"Path escapes repository: {ref}"
                assert not url.path or path.is_file(), f"Missing asset: {ref}"
                assert not url.fragment or url.fragment in ids, f"Missing target: {ref}"

    canonical = [
        a["href"]
        for tag, a in page.elements
        if tag == "link" and a.get("rel") == "canonical"
    ]
    metadata = {
        a["property"]: a.get("content")
        for tag, a in page.elements
        if tag == "meta" and "property" in a
    }
    assert canonical == [SITE] and metadata["og:url"] == SITE
    assert metadata["og:image"].startswith(SITE)
    assert (ROOT / metadata["og:image"].removeprefix(SITE)).is_file()
    assert metadata["og:image:alt"]
    print("Portfolio structure, local navigation, assets, and metadata passed.")


if __name__ == "__main__":
    check()
