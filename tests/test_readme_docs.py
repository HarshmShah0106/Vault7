"""Verification tests for README.md, SVG graph assets, and worked examples."""

from pathlib import Path
import re
import xml.etree.ElementTree as ET

from vault7_math import demo, evaluate, reconstruct

ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"


def test_all_readme_image_paths_resolve_and_are_valid_svgs() -> None:
    text = README.read_text(encoding="utf-8")

    md_imgs = re.findall(r"!\[[^\]]*\]\(([^)]+)\)", text)
    html_imgs = re.findall(r'<img[^>]+src="([^"]+)"', text)
    local_paths = [
        p for p in (md_imgs + html_imgs) if not p.startswith("http")
    ]
    assert len(local_paths) >= 130

    for rel in local_paths:
        target = ROOT / rel
        assert target.is_file(), f"Missing image referenced in README: {rel}"
        if target.suffix == ".svg":
            tree = ET.parse(target)
            assert tree.getroot().tag.endswith("svg")


def test_all_18_configs_and_110_scenarios_present() -> None:
    text = README.read_text(encoding="utf-8")
    total_scenarios = 0
    total_configs = 0

    for n in range(2, 8):
        for k in range(2, min(n, 5) + 1):
            total_configs += 1
            overview_path = ROOT / "docs" / "graphs" / "configurations" / f"{k}-of-{n}" / "overview.svg"
            assert overview_path.is_file()
            assert f"docs/graphs/configurations/{k}-of-{n}/overview.svg" in text
            for m in range(0, n + 1):
                total_scenarios += 1
                case_rel = f"docs/graphs/configurations/{k}-of-{n}/case-{m}.svg"
                assert (ROOT / case_rel).is_file()
                assert case_rel in text

    assert total_configs == 18
    assert total_scenarios == 110


def test_worked_examples_match_vault7_math() -> None:
    # 5-of-7 centerpiece
    c5 = demo(5, 7, 7)
    pts5 = [(x, evaluate(c5, x)) for x in range(1, 8)]
    assert reconstruct(pts5[:5], 5) == 7

    # 3-of-5 worked Lagrange example
    assert reconstruct([(1, 6), (2, 7), (4, 15)], 3) == 7

    # GF(17) worked example
    ff = [7, 3, 5, 2, 11]
    ff_pts = [(x, evaluate(ff, x, 17)) for x in range(1, 6)]
    assert reconstruct(ff_pts, 5, 17) == 7
