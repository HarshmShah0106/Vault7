"""Tests for Vault7 Task 1 backend foundation endpoints and error handling."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_returns_ok() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "Vault7"
    assert "version" in data
    assert data["database"] in {"connected", "not_connected"}
    assert "timestamp" in data


def test_info_endpoint_returns_factual_metadata() -> None:
    response = client.get("/api/v1/info")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Vault7"
    assert data["api_version"] == "v1"
    assert data["default_threshold"] == {"k": 5, "n": 7}
    assert data["configurable_bounds"] == {"min_k": 2, "max_n": 100}
    assert "health_check" in data["implemented_capabilities"]
    assert "cryptography" in data["planned_modules"]


def test_openapi_docs_available() -> None:
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert schema["info"]["title"] == "Vault7 API"
    assert "/api/v1/health" in schema["paths"]
    assert "/api/v1/info" in schema["paths"]


def test_cors_blocks_unlisted_origin() -> None:
    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": "https://untrusted-origin.example",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert "access-control-allow-origin" not in response.headers
