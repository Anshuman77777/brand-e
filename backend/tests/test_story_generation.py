import json

from fastapi.testclient import TestClient

from app.core import auth
from app.main import app


class FakeQuery:
    def __init__(self, rows):
        self.rows = rows

    def select(self, *_args):
        return self

    def eq(self, *_args):
        return self

    def limit(self, *_args):
        return self

    def execute(self):
        return type("Response", (), {"data": self.rows})()


class FakeClient:
    def __init__(self, rows):
        self.rows = rows

    def table(self, _name):
        return FakeQuery(self.rows)


PRODUCT = {
    "id": "product-123",
    "user_id": "user-123",
    "name": "Cedar Candle",
    "description": "A hand-poured cedar-scented candle.",
    "price": 24.5,
    "currency": "USD",
    "product_categories": {"name": "Home Fragrance"},
    "attributes": {"size": "8 oz"},
    "image_url": "https://example.com/candle.jpg",
}


def _story_payload():
    return {
        "story_title": "Meet the Cedar Candle",
        "goal": "Drive product awareness",
        "tone": "Warm",
        "caption": "Bring cedar warmth into your space.",
        "hashtags": ["#homefragrance"],
        "trending_hashtags": ["#homefragrance"],
        "trend_research_status": "fallback",
        "trend_research_source": "No live trend data was available.",
        "frames": [
            {
                "frame_number": 1,
                "headline": "Meet Cedar Candle",
                "body_text": "A hand-poured cedar-scented candle.",
                "cta": "Discover it",
                "visual_direction": "Show the product in warm natural light.",
                "image_prompt": "Product photo of the supplied candle.",
                "text_overlay_layout": "Headline top, body center, CTA bottom.",
            }
        ],
    }


def _configure(monkeypatch, rows=PRODUCT):
    app.dependency_overrides[auth.get_current_user_id] = lambda: "user-123"
    monkeypatch.setattr(
        "app.services.story_service.research_trends",
        lambda *_args: {"status": "fallback", "source": "test fallback", "items": []},
    )
    monkeypatch.setattr(
        "app.routers.studio.get_supabase_admin_client",
        lambda: FakeClient([] if rows is None else [rows]),
    )


def _clear_overrides():
    app.dependency_overrides.clear()


def test_story_generation_returns_valid_story_and_uses_product_facts(monkeypatch):
    _configure(monkeypatch)
    captured = {}

    def fake_call(messages, **_kwargs):
        captured["prompt"] = messages[1]["content"][0]["text"]
        return json.dumps(_story_payload())

    monkeypatch.setattr("app.services.story_service.groq_service._call_groq", fake_call)

    try:
        response = TestClient(app).post(
            "/studio/story",
            json={"product_id": "product-123", "goal": "Drive product awareness", "tone": "Warm", "image_url": "https://example.com/candle.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 200
    assert response.json()["frames"][0]["frame_number"] == 1
    assert '"name": "Cedar Candle"' in captured["prompt"]
    assert '"price": 24.5' in captured["prompt"]
    assert '"image_url": "https://example.com/candle.jpg"' in captured["prompt"]


def test_story_generation_returns_404_for_missing_product(monkeypatch):
    _configure(monkeypatch, rows=None)

    try:
        response = TestClient(app).post(
            "/studio/story",
            json={"product_id": "missing", "goal": "Awareness", "tone": "Warm", "image_url": "https://example.com/candle.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found."


def test_story_generation_returns_403_for_unauthorized_product(monkeypatch):
    unauthorized_product = {**PRODUCT, "user_id": "another-user"}
    _configure(monkeypatch, rows=unauthorized_product)

    try:
        response = TestClient(app).post(
            "/studio/story",
            json={"product_id": "product-123", "goal": "Awareness", "tone": "Warm", "image_url": "https://example.com/candle.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 403
    assert response.json()["detail"] == "You are not authorized to use this product."


def test_story_generation_rejects_invalid_input(monkeypatch):
    app.dependency_overrides[auth.get_current_user_id] = lambda: "user-123"

    try:
        response = TestClient(app).post(
            "/studio/story",
            json={"product_id": "", "goal": "", "tone": "Warm", "image_url": "https://example.com/candle.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 422


def test_story_generation_returns_503_for_malformed_ai_output(monkeypatch):
    _configure(monkeypatch)
    monkeypatch.setattr(
        "app.services.story_service.groq_service._call_groq",
        lambda *_args, **_kwargs: '{"story_title": "Incomplete"}',
    )

    try:
        response = TestClient(app).post(
            "/studio/story",
            json={"product_id": "product-123", "goal": "Awareness", "tone": "Warm", "image_url": "https://example.com/candle.jpg"},
            headers={"Authorization": "Bearer test-token"},
        )
    finally:
        _clear_overrides()

    assert response.status_code == 503
    assert "invalid Story response" in response.json()["detail"]


def test_story_generation_requires_authentication():
    response = TestClient(app).post(
        "/studio/story",
        json={
            "product_id": "product-123",
            "goal": "Awareness",
            "tone": "Warm",
            "image_url": "https://example.com/candle.jpg",
        },
    )

    assert response.status_code == 401


def test_story_response_contains_editable_layout_data():
    from app.schemas.story import StoryResponse

    response = StoryResponse(**_story_payload())

    assert response.frames[0].text_overlay_layout
    assert response.trending_hashtags == ["#homefragrance"]
