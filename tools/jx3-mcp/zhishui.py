"""Client for zhishui.cc private JX3 PVP API (/api/jx3/).

Only a CSRF cookie + X-CSRFToken header is needed. This is the primary data
source: simple, stable enough, and returns the full match history.
"""

import json
import time

import requests

BASE = "https://zhishui.cc/api/jx3/"


class ZhishuiError(RuntimeError):
    pass


class Zhishui:
    def __init__(self, timeout: int = 30):
        self.s = requests.Session()
        self.timeout = timeout
        self.s.headers.update(
            {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Referer": "https://zhishui.cc/",
                "User-Agent": "Mozilla/5.0 (compatible; jx3-mcp/1.0)",
            }
        )

    # ---- internals -------------------------------------------------
    def _csrf(self, force: bool = False) -> str:
        token = self.s.cookies.get("csrftoken")
        if token and not force:
            return token
        r = self.s.get(BASE + "csrf/", timeout=self.timeout)
        r.raise_for_status()
        token = self.s.cookies.get("csrftoken")
        if not token:
            raise ZhishuiError("csrf/ did not set csrftoken cookie")
        return token

    def _request(self, method: str, path: str, *, body=None, params=None):
        def send():
            token = self._csrf()
            return self.s.request(
                method,
                BASE + path,
                json=body if body is not None else None,
                params=params,
                headers={"X-CSRFToken": token},
                timeout=self.timeout,
            )

        r = send()
        # A stale/expired CSRF token is the only expected recoverable failure.
        if r.status_code in (401, 403):
            self._csrf(force=True)
            r = send()
        r.raise_for_status()
        try:
            return r.json()
        except ValueError:
            return {"raw": r.text}

    @staticmethod
    def _ok(data):
        """Return data as-is; surface API-level error codes consistently."""
        if isinstance(data, dict) and data.get("code") in (-1, 2):
            if data.get("code") == 2:
                return data  # fuzzy match: caller may need to disambiguate
        return data

    # ---- public endpoints ------------------------------------------
    def servers(self):
        """All game zones/servers: [{zone, server, full_name}]."""
        return self._request("GET", "rest/server/")

    def search(
        self,
        username: str,
        server: str,
        pvp_type: str = "3",
        page_size: int = 20,
        cursor: int = 0,
        global_id: str | None = None,
        person_id: str | None = None,
        match_time: str | None = None,
    ):
        """Full JJC record for a character: history_info[] + role_person_info.

        server must be the full "区-服" name, e.g. "电信区-唯我独尊".
        pvp_type: 2=2v2, 3=3v3, 5=5v5.
        """
        body = {
            "username": username,
            "server": server,
            "pvp_type": pvp_type,
            "cursor": cursor,
            "page_size": page_size,
        }
        if global_id:
            body["global_id"] = global_id
        if person_id:
            body["person_id"] = person_id
        if match_time:
            body["match_time"] = match_time
        return self._ok(self._request("POST", "search/", body=body))

    def top(self, **params):
        """Leaderboard (supports pvp_type, limit, time filters, etc.)."""
        return self._request("GET", "top/", params=params)

    def popular(self, **params):
        """Popular builds/stats; params usually include pvp_type."""
        params.setdefault("pvp_type", "3")
        return self._request("GET", "popular/", params=params)

    def popular_matchup(self, **params):
        params.setdefault("pvp_type", "3")
        return self._request("GET", "popular/matchup/", params=params)

    def popular_detail(self, name: str, **params):
        params.setdefault("pvp_type", "3")
        from urllib.parse import quote

        return self._request("GET", "popular/%s/" % quote(name, safe=""), params=params)

    def equip(self, kungfu: str, data):
        """Equipment lookup; `data` is serialized to a JSON string by the site."""
        return self._request(
            "GET", "equip/", params={"kungfu": kungfu, "data": json.dumps(data, ensure_ascii=False)}
        )

    def daily(self, daily_id):
        return self._request("GET", "daily/", params={"daily_id": daily_id})

    def detail(self, payload):
        """Generic POST /detail/ with a caller-supplied payload object."""
        return self._request("POST", "detail/", body=payload)
