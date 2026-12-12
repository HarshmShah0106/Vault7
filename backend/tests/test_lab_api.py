"""Tests for Task 2 SymPy educational polynomial verification endpoint."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_verify_polynomial_returns_symbolic_degree_and_points() -> None:
    response = client.post(
        "/api/v1/lab/verify-polynomial",
        json={
            "coefficients": [5, 3, 2],
            "x_values": [1, 2, 4],
            "prime_modulus": 17,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["actual_degree"] == 2
    assert data["intercept_at_zero"] == 5.0
    assert data["points"] == [
        {"x": 1.0, "y": 10.0},
        {"x": 2.0, "y": 19.0},
        {"x": 4.0, "y": 49.0},
    ]
    assert data["finite_field_points"] == [
        {"x": 1.0, "y": 10.0},
        {"x": 2.0, "y": 2.0},
        {"x": 4.0, "y": 15.0},
    ]


def test_verify_polynomial_rejects_zero_coordinate_and_non_prime() -> None:
    resp_zero = client.post(
        "/api/v1/lab/verify-polynomial",
        json={"coefficients": [5, 2], "x_values": [0, 1]},
    )
    assert resp_zero.status_code == 422

    resp_non_prime = client.post(
        "/api/v1/lab/verify-polynomial",
        json={"coefficients": [5, 2], "x_values": [1, 2], "prime_modulus": 9},
    )
    assert resp_non_prime.status_code == 422
