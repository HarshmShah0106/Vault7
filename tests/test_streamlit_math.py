from itertools import combinations
import pytest
from vault7_math import (
    adaptive_domain,
    alternative,
    candidate_polynomial_from_shares,
    demo,
    evaluate,
    field,
    independent_candidate_targets,
    interpolate,
    prime_after,
    reconstruct,
)


def test_quorum():
    c = demo(5, 7, 7)
    pts = [(x, evaluate(c, x)) for x in range(1, 8)]
    for group in combinations(pts, 5):
        assert reconstruct(list(group), 5) == 7
    with pytest.raises(ValueError):
        reconstruct(pts[:4], 5)
    for s in (1, 4, 10):
        assert alternative(c, [1, 2, 3, 4], 0, s) == s
        assert all(alternative(c, [1, 2, 3, 4], x, s) == y for x, y in pts[:4])


def test_field():
    c = field(5, 17, 7)
    pts = [(x, evaluate(c, x, 17)) for x in range(1, 8)]
    for group in combinations(pts, 5):
        assert reconstruct(list(group), 5, 17) == 7


def test_parabola():
    c = demo(3, 7, 7)
    assert c[2] != 0
    assert evaluate(c, 2) - 2 * evaluate(c, 1) + evaluate(c, 0) == 2 * c[2]
    # Verify vertex lies inside adaptive domain so curvature is clearly visible
    x_min, x_max = adaptive_domain([1, 2], 3, 7, c)
    vertex_x = float(-c[1] / (2 * c[2]))
    assert x_min < vertex_x < x_max


def test_leakage_free_candidate_polynomials():
    c = demo(5, 7, 7)
    selected = [(x, evaluate(c, x)) for x in (1, 2, 3, 4)]
    targets = independent_candidate_targets(selected)
    assert len(set(targets)) == 4

    for t in targets:
        assert candidate_polynomial_from_shares(selected, t, 0, k=5) == t
        for sx, sy in selected:
            assert candidate_polynomial_from_shares(selected, t, sx, k=5) == sy

    # Zero-share candidate must have genuine degree k - 1 (non-constant)
    vals_m0 = [candidate_polynomial_from_shares([], 10, x, k=5, variant_index=0) for x in range(6)]
    assert len(set(vals_m0)) > 1
    # 5th finite difference of a degree <= 4 polynomial is identically 0
    diffs = vals_m0
    for _ in range(5):
        diffs = [diffs[i + 1] - diffs[i] for i in range(len(diffs) - 1)]
    assert all(d == 0 for d in diffs)


def test_configurations_and_edge_cases():
    for k, n in [(2, 3), (3, 5), (5, 7), (7, 10)]:
        c = demo(k, n, 9)
        assert len(c) == k
        pts = [(x, evaluate(c, x)) for x in range(1, k + 2)]
        assert reconstruct(pts[:k], k) == 9
        assert reconstruct(pts, k) == 9  # Extra consistent share

    # 100-of-100 finite-field check
    p100 = prime_after(100)
    assert p100 == 101
    c100 = field(100, p100, 42)
    pts100 = [(x, evaluate(c100, x, p100)) for x in range(1, 101)]
    assert reconstruct(pts100, 100, p100) == 42

    # Duplicate & inconsistent shares rejected
    pts5 = [(x, evaluate(demo(3, 5, 6), x)) for x in range(1, 6)]
    with pytest.raises(ValueError):
        reconstruct([pts5[0], pts5[0], pts5[2]], 3)
    with pytest.raises(ValueError):
        reconstruct([pts5[0], pts5[1], pts5[2], (4, pts5[3][1] + 5)], 3)
