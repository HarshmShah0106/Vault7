"""Verification tests for README.md, 110 independent scenario SVGs, and worked math."""

from pathlib import Path
import re
import xml.etree.ElementTree as ET

from vault7_math import demo, evaluate, reconstruct

ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"


def test_no_combined_scenario_graphs_exist_or_referenced() -> None:
    text = README.read_text(encoding="utf-8")
    overview_files = list((ROOT / "docs").rglob("overview.svg"))
    assert overview_files == [], f"Found obsolete combined overview SVGs: {overview_files}"
    assert not (ROOT / "docs" / "graphs" / "4-vs-5-comparison.svg").exists()
    assert "overview.svg" not in text
    assert "4-vs-5-comparison.svg" not in text


def test_all_readme_image_paths_resolve_and_are_valid_svgs() -> None:
    text = README.read_text(encoding="utf-8")
    md_imgs = re.findall(r"!\[[^\]]*\]\(([^)]+)\)", text)
    html_imgs = re.findall(r'<img[^>]+src="([^"]+)"', text)
    local_paths = [p for p in (md_imgs + html_imgs) if not p.startswith("http")]
    assert len(local_paths) >= 115

    for rel in local_paths:
        target = ROOT / rel
        assert target.is_file(), f"Missing image referenced in README: {rel}"
        if target.suffix == ".svg":
            tree = ET.parse(target)
            assert tree.getroot().tag.endswith("svg")


def test_all_18_configs_and_110_individual_svgs_present_and_single_panel() -> None:
    text = README.read_text(encoding="utf-8")
    total_scenarios = 0
    total_configs = 0

    for n in range(2, 8):
        for k in range(2, min(n, 5) + 1):
            total_configs += 1
            for m in range(0, n + 1):
                total_scenarios += 1
                case_rel = f"docs/graphs/configurations/{k}-of-{n}/case-{m}.svg"
                svg_path = ROOT / case_rel
                assert svg_path.is_file(), f"Missing {case_rel}"
                assert case_rel in text

                tree = ET.parse(svg_path)
                root_el = tree.getroot()
                assert root_el.attrib.get("viewBox") == "0 0 1200 720"
                clip_paths = [el for el in root_el.iter() if el.tag.endswith("clipPath")]
                assert len(clip_paths) == 1, f"{case_rel} must have exactly 1 plotting area"

    assert total_configs == 18
    assert total_scenarios == 110


def test_worked_examples_match_vault7_math() -> None:
    c5 = demo(5, 7, 7)
    pts5 = [(x, evaluate(c5, x)) for x in range(1, 8)]
    assert reconstruct(pts5[:5], 5) == 7
    assert reconstruct([(1, 6), (2, 7), (4, 15)], 3) == 7

    ff = [7, 3, 5, 2, 11]
    ff_pts = [(x, evaluate(ff, x, 17)) for x in range(1, 6)]
    assert reconstruct(ff_pts, 5, 17) == 7


def test_readme_has_no_control_characters_and_correct_totals() -> None:
    text = README.read_text(encoding="utf-8")
    bad = [(idx, repr(ch)) for idx, ch in enumerate(text) if ord(ch) < 32 and ch not in "\n\r\t"]
    assert bad == [], f"Unexpected control characters in README.md: {bad[:5]}"

    # Verify LaTeX commands were not mangled and total teams = 210
    assert "\\frac" in text
    assert "\\prod" in text
    assert "\\sum" in text
    assert "\\cdots" in text
    assert "\\pmod" in text
    assert "**210**" in text
    assert "215" not in text
