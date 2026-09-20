from types import SimpleNamespace

import httpx
from fastapi.testclient import TestClient

from app.core import auth
from app.main import app


ACCOUNT = SimpleNamespace(
    id="account-123",
    user_id="user-123",
    instagram_business_id="17841400000000000",
    access_token="stored-token",
)


def _configure(monkeypatch, account=ACCOUNT):
    app.dependency_overrides[auth.get_current_user_id] = lambda: "user-123"
    monkeypatch.setattr("app.routers.instagram.get_by_user_id", lambda _user_id: account)
    monkeypatch.setattr("app.services.instagram_service.validate_story_image_url", lambda _url: None)


def _clear_overrides():
    app.dependency_overrides.clear()


def test_story_publish_success(monkeypatch):
    _configure(monkeypatch)
    captured = {}

    def fake_publish(image_url, account):
        captured["image_url"] = image_url
        captured["account"] = account
        return {"story_id": "story-456"}

    monkeypatch.setattr("app.routers.instagram.publish_instagram_story", fake_publish)

    try:
        response = TestClient(app).post(
            "/instagram/story/publish",
            json={"image_url": "https://cdn.example.com/story.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 200
    assert response.json() == {
        "success": True,
        "story_id": "story-456",
        "message": "Your Story has been published to Instagram successfully!",
    }
    assert captured["image_url"] == "https://cdn.example.com/story.jpg"
    assert captured["account"] is ACCOUNT


def test_story_publish_rejects_invalid_image(monkeypatch):
    _configure(monkeypatch)
    monkeypatch.setattr(
        "app.services.instagram_service.validate_story_image_url",
        lambda _url: (_ for _ in ()).throw(ValueError("Story images must be JPEG files.")),
    )

    try:
        response = TestClient(app).post(
            "/instagram/story/publish",
            json={"image_url": "https://cdn.example.com/story.png"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 400
    assert response.json()["detail"] == "Story images must be JPEG files."


def test_story_publish_returns_404_without_account(monkeypatch):
    _configure(monkeypatch, account=None)

    try:
        response = TestClient(app).post(
            "/instagram/story/publish",
            json={"image_url": "https://cdn.example.com/story.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 404
    assert response.json()["detail"] == "No Instagram account is connected to this user."


def test_story_publish_maps_graph_failure_to_503(monkeypatch):
    _configure(monkeypatch)
    monkeypatch.setattr(
        "app.routers.instagram.publish_instagram_story",
        lambda *_args: (_ for _ in ()).throw(RuntimeError("Instagram API unavailable")),
    )

    try:
        response = TestClient(app).post(
            "/instagram/story/publish",
            json={"image_url": "https://cdn.example.com/story.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 503
    assert response.json()["detail"] == "Instagram API unavailable"


def test_story_container_uses_stories_media_type(monkeypatch):
    from app.services import instagram_service

    captured = {}

    class FakeClient:
        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

        def post(self, url, params):
            captured["url"] = url
            captured["params"] = params
            return httpx.Response(200, json={"id": "container-123"})

    monkeypatch.setattr(instagram_service.httpx, "Client", lambda **_kwargs: FakeClient())

    creation_id = instagram_service.create_story_media_container(
        "https://cdn.example.com/story.jpg",
        ACCOUNT,
    )

    assert creation_id == "container-123"
    assert captured["url"].endswith(f"/{ACCOUNT.instagram_business_id}/media")
    assert captured["params"] == {
        "image_url": "https://cdn.example.com/story.jpg",
        "media_type": "STORIES",
        "access_token": "stored-token",
    }
