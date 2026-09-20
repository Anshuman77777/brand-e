import httpx

from app.services import trend_research


def test_trend_research_returns_live_results(monkeypatch):
    class Response:
        text = '<a class="result__a" href="https://example.com/trend">Lipstick hooks</a>'

        def raise_for_status(self):
            return None

    monkeypatch.setattr(trend_research.httpx, "get", lambda *_args, **_kwargs: Response())

    result = trend_research.research_trends("Makeup", "Red lipstick")

    assert result["status"] == "live"
    assert result["items"][0]["title"] == "Lipstick hooks"


def test_trend_research_returns_explicit_fallback(monkeypatch):
    def fail(*_args, **_kwargs):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr(trend_research.httpx, "get", fail)

    result = trend_research.research_trends("Makeup", "Red lipstick")

    assert result["status"] == "fallback"
    assert "No live trend data" in result["source"]