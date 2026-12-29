"""Tests for contact/waitlist persistence, account deletion and report ownership."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend import models
from backend.auth_utils import create_access_token
from backend.database import Base, get_db
from backend.main import app, ip_rate_limits

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    SQLALCHEMY_TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_db():
    app.dependency_overrides[get_db] = override_get_db
    Base.metadata.create_all(bind=test_engine)
    ip_rate_limits.clear()
    yield
    Base.metadata.drop_all(bind=test_engine)
    app.dependency_overrides.clear()
    ip_rate_limits.clear()


@pytest.fixture
def client():
    return TestClient(app)


def _create_user(email="privacy@example.com"):
    db = TestingSessionLocal()
    user = models.User(
        id="usr-privacy-test",
        name="Test User",
        email=email,
        karma=100,
        role="user",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    db.close()
    return user


def test_waitlist_persists_and_notifies_admin(client, monkeypatch):
    sent = []

    def fake_send(to_email, subject, html_content):
        sent.append(to_email)
        return True

    monkeypatch.setattr("backend.main.send_resend_email", fake_send)

    first = client.post("/api/waitlist", json={"email": "User@Example.com", "city": "Verona"})
    assert first.status_code == 200, first.text
    assert sent[0] == "sentinelappsecurity@gmail.com"
    assert "user@example.com" in sent

    second = client.post("/api/waitlist", json={"email": "user@example.com", "city": "Milano"})
    assert second.status_code == 200, second.text

    db = TestingSessionLocal()
    rows = db.query(models.WaitlistSignup).all()
    assert len(rows) == 1
    assert rows[0].city == "Milano"
    db.close()


def test_contact_sends_admin_notification(client, monkeypatch):
    sent = []

    def fake_send(to_email, subject, html_content):
        sent.append((to_email, subject, html_content))
        return True

    monkeypatch.setattr("backend.main.send_resend_email", fake_send)

    res = client.post(
        "/api/contact",
        json={
            "name": "Mario",
            "email": "mario@example.com",
            "request_type": "Azienda / attività",
            "city": "Verona",
            "message": "Vorrei una demo",
        },
    )
    assert res.status_code == 200, res.text
    assert any(to == "sentinelappsecurity@gmail.com" for to, _, _ in sent)
    assert any(to == "mario@example.com" for to, _, _ in sent)


def test_report_owner_comes_from_token_and_account_deletion_cleans_data(client, monkeypatch):
    monkeypatch.setattr("backend.main.send_resend_email", lambda *args, **kwargs: True)
    user = _create_user()
    token = create_access_token(user.id)

    db = TestingSessionLocal()
    db.add(models.WaitlistSignup(email=user.email, city="Verona"))
    db.add(models.ModerationAuditLog(user_id=user.id, action="FLAG", text="test"))
    db.commit()
    db.close()

    payload = {
        "id": "inc-privacy-1",
        "type": "traffic",
        "title": "Cantiere in via Roma",
        "description": "Corsia chiusa per lavori.",
        "severity": "medium",
        "latitude": 45.4384,
        "longitude": 10.9916,
        "address": "Via Roma, Verona",
        "city": "Verona",
        "status": "active",
        "media_urls": [],
        "reported_by_id": "usr-spoofed",
    }
    created = client.post(
        "/api/incidents",
        json=payload,
        headers={"Authorization": f"Bearer {token}"},
    )
    assert created.status_code == 200, created.text
    assert created.json()["reported_by_id"] == user.id

    anonymous = client.post(
        "/api/incidents",
        json={**payload, "id": "inc-privacy-anon"},
    )
    assert anonymous.status_code == 200, anonymous.text
    assert anonymous.json()["reported_by_id"] is None

    deleted = client.delete("/api/users/me", headers={"Authorization": f"Bearer {token}"})
    assert deleted.status_code == 200, deleted.text
    assert deleted.json()["deleted_incidents"] == 1

    db = TestingSessionLocal()
    assert db.query(models.User).filter(models.User.id == user.id).first() is None
    assert db.query(models.Incident).filter(models.Incident.id == "inc-privacy-1").first() is None
    assert db.query(models.Incident).filter(models.Incident.id == "inc-privacy-anon").first() is not None
    assert db.query(models.WaitlistSignup).filter(models.WaitlistSignup.email == user.email).first() is None
    assert db.query(models.ModerationAuditLog).filter(models.ModerationAuditLog.user_id == user.id).first() is None
    db.close()
