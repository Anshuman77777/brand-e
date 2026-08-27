from types import SimpleNamespace

from app.agent import graph


def test_notify_human_resolves_foreign_keys_and_stores_message(monkeypatch):
    account = SimpleNamespace(id="account-uuid", access_token="token")
    synced_users = []
    inbox_writes = []
    monkeypatch.setattr(graph, "get_by_business_id", lambda _business_id: account)
    monkeypatch.setattr(
        graph,
        "sync_instagram_user",
        lambda *args: synced_users.append(args) or "user-row-uuid",
    )
    monkeypatch.setattr(
        graph,
        "write_instagram_inbox",
        lambda *args: inbox_writes.append(args),
    )

    response = graph.notify_human(
        "Escalate when a user requests a call.",
        "Please have someone call me.",
        "business-id",
        "instagram-user-id",
    )

    assert response == graph.NOTIFY_RESPONSE
    assert synced_users == [("account-uuid", "instagram-user-id", "token")]
    assert inbox_writes == [
        ("account-uuid", "user-row-uuid", "Please have someone call me.")
    ]
