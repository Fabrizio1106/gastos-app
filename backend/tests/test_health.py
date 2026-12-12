from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_ok_cuando_db_responde(monkeypatch):
    monkeypatch.setattr("app.main.check_db", lambda: True)
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"api": "ok", "db": "ok"}


def test_health_503_cuando_db_falla(monkeypatch):
    monkeypatch.setattr("app.main.check_db", lambda: False)
    r = client.get("/health")
    assert r.status_code == 503
    assert r.json() == {"api": "ok", "db": "error"}
