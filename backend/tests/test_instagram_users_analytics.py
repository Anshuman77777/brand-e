from types import SimpleNamespace

from app.analytics import instagram_users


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

    instagram_users.run_instagram_user_analytics(
        account,
        {"sender": {"id": "user-id"}, "recipient": {"id": "business-id"}},
    )

    assert calls == [("account-uuid", "user-id", "token")]
