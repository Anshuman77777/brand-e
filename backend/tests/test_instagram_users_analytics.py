from types import SimpleNamespace

import pytest

from app.analytics import instagram_analytics, instagram_users
from app.analytics.enums import Intent, Sentiment
from app.analytics.instagram_analytics import InstagramContentClassification


class FakeResponse:
    def __init__(self, data):
        self.data = data


class FakeQuery:
    def __init__(self, client, table_name):
        self.client = client
        self.table_name = table_name
        self.operation = "select"

    def select(self, _fields):
        return self

    def eq(self, field, value):
        self.client.filters[field] = value
        return self

    def gte(self, field, value):
        self.client.filters[field] = value
        return self

    def limit(self, _count):
        return self

    def insert(self, payload):
        self.operation = "insert"
        self.client.insert_payload = payload
        return self

    def update(self, payload):
        self.operation = "update"
        self.client.update_payload = payload
        return self

    def execute(self):
        if self.operation == "select":
            return FakeResponse(self.client.selected_rows)
        return FakeResponse([])


class FakeClient:
    def __init__(self, selected_rows):
        self.selected_rows = selected_rows
        self.filters = {}
        self.insert_payload = None
        self.update_payload = None

    def table(self, table_name):
        return FakeQuery(self, table_name)


def test_inserts_missing_instagram_user(monkeypatch):
    client = FakeClient([])
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)

    instagram_users.sync_instagram_user("account", "user", "token")

    assert client.filters == {
        "instagram_account_id": "account",
        "instagram_user_id": "user",
    }
    assert client.insert_payload == {
        "instagram_account_id": "account",
        "instagram_user_id": "user",
    }


def test_does_not_fetch_existing_username(monkeypatch):
    client = FakeClient([{"id": "row", "username": "known"}])
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)
    graph_calls = []
    monkeypatch.setattr(
        instagram_users,
        "_get_username",
        lambda *args: graph_calls.append(args),
    )

    instagram_users.sync_instagram_user("account", "user", "token")

    assert graph_calls == []
    assert client.update_payload is None


def test_fetches_and_updates_missing_username(monkeypatch):
    client = FakeClient([{"id": "row", "username": None}])
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)
    monkeypatch.setattr(instagram_users, "_get_username", lambda user, token: "resolved_name")

    instagram_users.sync_instagram_user("account", "user", "token")

    assert client.update_payload == {"username": "resolved_name"}


def test_analytics_uses_sender_when_recipient_is_business_account(monkeypatch):
    account = SimpleNamespace(
        id="account-uuid",
        instagram_business_id="business-id",
        access_token="token",
    )
    calls = []
    monkeypatch.setattr(
        instagram_users,
        "sync_instagram_user",
        lambda *args: calls.append(args),
    )
    monkeypatch.setattr(instagram_users, "write_instagram_analytics", lambda *args: None)

    instagram_users.run_instagram_user_analytics(
        account,
        {"sender": {"id": "user-id"}, "recipient": {"id": "business-id"}},
    )

    assert calls == [("account-uuid", "user-id", "token")]


def test_writes_dm_analytics_with_structured_classification(monkeypatch):
    client = FakeClient([])
    account = SimpleNamespace(id="account-uuid")
    event = {"message": {"text": "How much does it cost?"}}
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)
    monkeypatch.setattr(
        instagram_users,
        "classify_instagram_content",
        lambda content: InstagramContentClassification(
            sentiment=Sentiment.NEUTRAL,
            sentiment_confidence=0.91,
            intent=Intent.PRICING,
        ),
    )

    instagram_users.write_instagram_analytics(account, event, "user-row", "incoming")

    assert client.insert_payload == {
        "instagram_account_id": "account-uuid",
        "instagram_user_id": "user-row",
        "event_type": "dm",
        "direction": "incoming",
        "content": "How much does it cost?",
        "sentiment": "neutral",
        "sentiment_confidence": 0.91,
        "intent": "pricing",
        "spam_score": 0,
        "raw_data": event,
    }


def test_writes_human_escalation_message_to_inbox(monkeypatch):
    client = FakeClient([])
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)

    instagram_users.write_instagram_inbox(
        "account-uuid",
        "user-row-uuid",
        "Please have someone call me.",
    )

    assert client.insert_payload == {
        "instagram_account_id": "account-uuid",
        "instagram_user_id": "user-row-uuid",
        "text": "Please have someone call me.",
    }


def test_missing_content_skips_classifier_and_stores_null_labels(monkeypatch):
    client = FakeClient([])
    account = SimpleNamespace(id="account-uuid")
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)
    monkeypatch.setattr(
        instagram_users,
        "classify_instagram_content",
        lambda _content: pytest.fail("classifier should not run without content"),
    )

    instagram_users.write_instagram_analytics(account, {"message": {}}, None, "incoming")

    assert client.insert_payload["content"] is None
    assert client.insert_payload["sentiment"] is None
    assert client.insert_payload["sentiment_confidence"] is None
    assert client.insert_payload["intent"] is None


def test_writes_comment_analytics(monkeypatch):
    client = FakeClient([])
    account = SimpleNamespace(id="account-uuid")
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)
    monkeypatch.setattr(
        instagram_users,
        "classify_instagram_content",
        lambda _content: InstagramContentClassification(
            sentiment=Sentiment.NEGATIVE,
            sentiment_confidence=0.8,
            intent=Intent.COMPLAINT,
        ),
    )

    instagram_users.write_instagram_analytics(
        account,
        {"from": {"id": "person"}, "message": "This arrived damaged"},
        "user-row",
        "incoming",
    )

    assert client.insert_payload["event_type"] == "comment"
    assert client.insert_payload["content"] == "This arrived damaged"
    assert client.insert_payload["intent"] == "complaint"
    assert client.insert_payload["spam_score"] == 0


def test_classifier_failure_still_writes_event_without_ai_labels(monkeypatch):
    client = FakeClient([])
    account = SimpleNamespace(id="account-uuid")
    monkeypatch.setattr(instagram_users, "_get_client", lambda: client)
    monkeypatch.setattr(
        instagram_users,
        "classify_instagram_content",
        lambda _content: (_ for _ in ()).throw(RuntimeError("Groq unavailable")),
    )

    instagram_users.write_instagram_analytics(
        account, {"message": {"text": "Please help"}}, None, "incoming"
    )

    assert client.insert_payload["sentiment"] is None
    assert client.insert_payload["intent"] is None


def test_confidence_schema_is_limited_to_zero_through_one():
    with pytest.raises(ValueError):
        InstagramContentClassification(
            sentiment=Sentiment.POSITIVE,
            sentiment_confidence=1.01,
            intent=Intent.FEEDBACK,
        )


def test_safe_wrapper_swallows_database_failures(monkeypatch):
    account = SimpleNamespace(id="account-uuid")
    monkeypatch.setattr(
        instagram_users,
        "run_instagram_user_analytics",
        lambda *_args: (_ for _ in ()).throw(RuntimeError("Supabase unavailable")),
    )

    instagram_users.run_instagram_user_analytics_safely(account, {})


def test_spam_score_increases_for_repeated_messages_by_same_user():
    score = instagram_analytics.compute_spam_score(
        "Buy now!!!",
        Intent.INQUIRY,
        "user-row",
        [
            {
                "instagram_user_id": "user-row",
                "direction": "incoming",
                "content": "Buy now",
            },
            {
                "instagram_user_id": "user-row",
                "direction": "incoming",
                "content": "Buy now",
            },
        ],
    )

    assert score > 0


def test_spam_score_increases_for_near_identical_messages_from_different_users():
    score = instagram_analytics.compute_spam_score(
        "Limited offer buy now",
        Intent.INQUIRY,
        "current-user",
        [
            {
                "instagram_user_id": "other-user",
                "direction": "incoming",
                "content": "Limited offer, buy now!",
            },
            {
                "instagram_user_id": "third-user",
                "direction": "incoming",
                "content": "Limited offer buy now",
            },
        ],
    )

    assert score > 0


def test_complaint_and_support_spam_scores_are_zero():
    for intent in (Intent.COMPLAINT, Intent.SUPPORT):
        assert (
            instagram_analytics.compute_spam_score(
                "Please help with my order",
                intent,
                "user-row",
                [{"instagram_user_id": "user-row", "content": "Please help with my order"}],
            )
            == 0
        )
