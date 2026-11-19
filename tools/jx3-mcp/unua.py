"""Client for jx3.unua.top REST API (/api/...).

This site is behind a proprietary "client-proof" anti-bot handshake. The
frontend computes a SHA-256 based proof over method/path/timestamp/nonce/token
(and encrypts POST bodies with a derived keystream). We replicate it here so
the richer data (match detail, replay, indicators, comps, rankings) is usable.

Caveat: the algorithm is tied to the site's current frontend. If it changes,
signed requests will start returning 403 and this module needs re-syncing.
"""

import base64
import hashlib
import json
import secrets
import time
from urllib.parse import urlencode

import requests

BASE = "https://jx3.unua.top"


class UnuaError(RuntimeError):
    pass


def sha256_hex(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def keystream(length: int, seed: str) -> bytes:
    """Concatenated SHA256(seed:0), SHA256(seed:1), ... truncated to length."""
    out = bytearray()
    i = 0
    while len(out) < length:
        out.extend(hashlib.sha256(f"{seed}:{i}".encode("utf-8")).digest())
        i += 1
    return bytes(out[:length])


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


class ClientProof:
    def __init__(self, session: requests.Session):
        self.s = session
        self.cache = None

    def get(self) -> dict:
        now = int(time.time())
        if self.cache and self.cache["expiresAt"] - now > 60:
            return self.cache
        t0 = time.time()
        r = self.s.get(
            BASE + "/api/client-proof",
            timeout=20,
            headers={"Accept": "application/json"},
        )
        r.raise_for_status()
        t1 = time.time()
        d = r.json()
        if not isinstance(d.get("token"), str):
            raise UnuaError("client-proof response missing token")
        self.cache = {
            "token": d["token"],
            "expiresAt": int(d["expiresAt"]),
            "offset": int(d.get("serverTimeMs", int((t0 + t1) / 2 * 1000)))
            - int((t0 + t1) / 2 * 1000),
            "kid": d.get("kid"),
            "salt": d.get("dailySalt"),
            "aliases": d.get("headerAliases") or {},
        }
        return self.cache

    def invalidate(self):
        self.cache = None

    def _server_now_ms(self) -> int:
        return int(time.time() * 1000) + self.cache["offset"]

    def signed(self, method: str, path: str, body_str: str | None = None):
        """Return (headers, outgoing_body) for a signed API request."""
        c = self.get()
        ts = str(int(self._server_now_ms() / 1000))
        nonce = secrets.token_hex(12)  # 24 hex chars, like crypto.randomUUID().slice(0,24)
        tail = f":{c['kid']}:{c['salt']}" if c["kid"] and c["salt"] else ""
        aliases = c["aliases"]
        h = {
            aliases.get("token", "x-client-proof-token"): c["token"],
            aliases.get("timestamp", "x-client-proof-ts"): ts,
            aliases.get("nonce", "x-client-proof-nonce"): nonce,
        }
        if c["kid"] and c["salt"]:
            h[aliases.get("kid", "x-client-proof-kid")] = c["kid"]
            h[aliases.get("daily", "x-client-proof-daily")] = c["salt"]

        outgoing = None
        method_u = method.upper()
        if body_str is not None and method_u not in ("GET", "HEAD"):
            # Derive keystream, XOR-encrypt the JSON body, wrap it.
            n_enc = f"{method_u}:{path}:{ts}:{nonce}:{c['token']}{tail}"
            body_bytes = body_str.encode("utf-8")
            ks = keystream(len(body_bytes), f"enc:{n_enc}")
            p = b64url(bytes(a ^ b for a, b in zip(body_bytes, ks)))
            check = sha256_hex(f"check:{n_enc}:{p}")
            outgoing = json.dumps(
                {"v": 1, "p": p, "c": check}, separators=(",", ":"), ensure_ascii=False
            )
            body_hash = sha256_hex(outgoing)
            h[aliases.get("bodyHash", "x-client-proof-body")] = body_hash
            h["x-request-body-encoding"] = "jx3-v1"
        else:
            body_hash = sha256_hex("")
            h[aliases.get("bodyHash", "x-client-proof-body")] = body_hash

        n_proof = f"{method_u}:{path}:{ts}:{nonce}:{c['token']}:{body_hash}{tail}"
        h[aliases.get("proof", "x-client-proof")] = sha256_hex(n_proof)
        return h, outgoing


class Unua:
    def __init__(self, timeout: int = 30):
        self.s = requests.Session()
        self.timeout = timeout
        self.s.headers.update(
            {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Referer": "https://jx3.unua.top/",
                "User-Agent": "Mozilla/5.0 (compatible; jx3-mcp/1.0)",
            }
        )
        self.proof = ClientProof(self.s)

    # ---- internals -------------------------------------------------
    def _post(self, path: str, payload: dict):
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        for attempt in range(2):
            headers, outgoing = self.proof.signed("POST", path, body)
            r = self.s.post(
                BASE + path,
                data=outgoing.encode("utf-8"),
                headers=headers,
                timeout=self.timeout,
            )
            if (
                r.status_code == 403
                and r.headers.get("x-client-proof-refresh") == "1"
                and attempt == 0
            ):
                self.proof.invalidate()
                continue
            r.raise_for_status()
            try:
                return r.json()
            except ValueError:
                return {"raw": r.text}
        raise UnuaError("client-proof refresh retry failed")

    def _get(self, path: str, params: dict | None = None):
        clean = {k: v for k, v in (params or {}).items() if v is not None}
        query = urlencode(clean)
        full = path + ("?" + query if query else "")
        for attempt in range(2):
            headers, _ = self.proof.signed("GET", full)
            r = self.s.get(BASE + full, headers=headers, timeout=self.timeout)
            if (
                r.status_code == 403
                and r.headers.get("x-client-proof-refresh") == "1"
                and attempt == 0
            ):
                self.proof.invalidate()
                continue
            r.raise_for_status()
            try:
                return r.json()
            except ValueError:
                return {"raw": r.text}
        raise UnuaError("client-proof refresh retry failed")

    # ---- public endpoints ------------------------------------------
    def servers(self):
        return self._get("/api/server-list")

    def rank_time_tags(self, refresh: bool = False):
        params = {"_t": int(time.time() * 1000)} if refresh else None
        return self._get("/api/rank/time-tags", params)

    def rank_top1000(self, time_type=None, time_value=None, pvp_type=None, hei_ma_bang=False):
        params = {"pvp_type": pvp_type}
        if time_type is not None:
            params["time_type"] = time_type
        if time_value is not None:
            params["time_value"] = time_value
        if hei_ma_bang:
            params["hei_ma_bang"] = "true"
        return self._get("/api/rank/top1000", params)

    def rank_kungfu_distribution(self, type="3c", mode="summary", limit=5):
        return self._get(
            "/api/rank/kungfu-distribution",
            {"type": type, "mode": mode, "limit": str(limit)},
        )

    def rank_jjc_stats(self, **params):
        return self._get("/api/rank/jjc-stats", params)

    def player_home_page(
        self,
        role_name: str,
        server: str,
        mode: str = "3v3",
        cursor: int = 0,
        global_role_id=None,
        only_matches=None,
        person_id=None,
        roleid=None,
        match_id=None,
        match_mode=None,
        kungfu=None,
        zone=None,
        defer_matches: bool = False,
        force_refresh: bool = False,
    ):
        payload = {
            "roleName": role_name,
            "server": server,
            "mode": mode,
            "cursor": cursor,
            "globalRoleId": global_role_id,
            "onlyMatches": only_matches,
            "personId": person_id,
            "roleid": roleid,
            "matchId": match_id,
            "matchMode": match_mode,
            "kungfu": kungfu,
            "zone": zone,
            "deferMatches": defer_matches is True,
            "forceRefresh": force_refresh is True,
        }
        return self._post("/api/player/home-page", payload)

    def player_indicator(self, role_id, server, zone, role_name, mode="3v3"):
        return self._post(
            "/api/player/indicator",
            {
                "roleId": role_id,
                "server": server,
                "zone": zone,
                "roleName": role_name,
                "mode": mode,
            },
        )

    def player_person_basic(self, person_id=None, role_name=None, server=None, zone=None,
                            role_id=None, roleid=None, global_role_id=None, avatar=None,
                            kungfu=None):
        return self._post(
            "/api/player/person-basic",
            {
                "personId": person_id,
                "roleName": role_name,
                "server": server,
                "zone": zone,
                "roleId": role_id,
                "roleid": roleid,
                "globalRoleId": global_role_id,
                "avatar": avatar,
                "kungfu": kungfu,
            },
        )

    def player_person_num(self, person_num):
        return self._post("/api/player/person-num", {"personNum": person_num})

    def player_season_highest(self, global_role_id, mode="3v3"):
        return self._post(
            "/api/player/season-highest-score",
            {"globalRoleId": global_role_id, "mode": mode},
        )

    def player_recent_comps(self, role_name, server, mode="3v3"):
        return self._post(
            "/api/player/recent-comps",
            {"roleName": role_name, "server": server, "mode": mode},
        )

    def match_detail(self, match_id, mode=None):
        return self._post("/api/match/detail", {"match_id": match_id, "mode": mode})

    def match_replay(self, match_id, mode=None):
        return self._post("/api/match/replay", {"match_id": match_id, "mode": mode})

    def equip_detail(self, equips, kungfu=None):
        return self._post("/api/equip/detail", {"equips": equips, "kungfu": kungfu})
