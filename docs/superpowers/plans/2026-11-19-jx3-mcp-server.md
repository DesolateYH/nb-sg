# JX3 JJC 战绩 MCP Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a stdio MCP server on example.com that lets the local Hermes query JX3 名剑大会 (JJC) 战绩 for a named character, aggregating everything both sites expose.

**Architecture:** Python FastMCP server over **stdio** (no TCP listener — inherently only the local Hermes process that spawns it can talk to it, satisfying "只允许本地 hermes 连接"). Two source modules: `zhishui.py` (primary, simple CSRF + `/api/jx3/`) and `unua.py` (enhancement, reverse-engineered SHA-256 `client-proof` for `/api/...`). Tools return raw JSON so no data is lost.

**Tech Stack:** Python 3.12, `mcp` (FastMCP), `requests`, venv at `/opt/jx3-mcp/venv`; Hermes `mcp add --command ... --args ...`.

---

## File Structure (on 120, source kept in repo `tools/jx3-mcp/`)

- `tools/jx3-mcp/zhishui.py` — CSRF session + all `/api/jx3/` endpoints.
- `tools/jx3-mcp/unua.py` — client-proof handshake + all `/api/...` endpoints.
- `tools/jx3-mcp/server.py` — FastMCP tool definitions (the only entry point).
- `tools/jx3-mcp/requirements.txt` — `mcp`, `requests`.
- `tools/jx3-mcp/test_smoke.py` — live smoke test against both sites (no mocks; the APIs are the spec).
- `tools/jx3-mcp/README.md` — deploy + `hermes mcp add` instructions.

## Data source contract (verified by spike 2026-11-19)

**zhishui.cc** base `/api/jx3/`, `GET /csrf/` sets `csrftoken` cookie; POSTs need `X-CSRFToken` header.
- `GET rest/server/` → servers; `POST search/` body `{username, server(full "区-服"), pvp_type:"3", cursor:0, page_size:20}` → `{code, message, data:{history_info[], role_person_info}}`; `GET top/`, `GET popular/`, `GET popular/matchup/`, `GET popular/<name>/`, `GET equip/?kungfu=&data=`, `GET daily/?daily_id=`, `POST detail/`. `pvp_type` 2/3/5 = 2v2/3v3/5v5.

**jx3.unua.top** base `/api/`. `GET /client-proof` → `{token, expiresAt, serverTimeMs, kid, dailySalt, headerAliases}`. For every non-GET with a JSON string body:
- `ctx.n = upper(method):pathWithSearch:ts:nonce:token[:kid:salt]`
- keystream `m(n)` = concat of SHA256(`enc:<n>:<i>`), i=0.. until body length; `p` = base64url(body XOR keystream)
- `c` = sha256hex(`check:<ctx.n>:<p>`); encrypted body = `{"v":1,"p":...,"c":...}`
- `bodyHash` = sha256hex(encrypted body string)
- proof = sha256hex(`upper(method):path:ts:nonce:token:bodyHash[:kid:salt]`)
- headers = `headerAliases` mapped {token,timestamp,nonce,proof,bodyHash,kid,daily} + `x-request-body-encoding: jx3-v1`
- 403 + `x-client-proof-refresh:1` → drop cached proof, retry once.
- Endpoints: `POST /player/home-page` `{roleName,server,mode:"3v3",cursor:0,...}`, `/match/detail` `{match_id,mode}`, `/match/replay`, `/player/indicator`, `/player/person-basic`, `/player/person-num`, `/player/season-highest-score`, `/player/recent-comps`, `/equip/detail`, `/rank/top1000?time_type&time_value&pvp_type`, `/rank/jjc-stats`, `/rank/kungfu-distribution`, `/rank/time-tags`, `/server-list`.

---

### Task 1: Repo files + zhishui client
**Files:** Create `tools/jx3-mcp/zhishui.py`, `tools/jx3-mcp/requirements.txt`
- [ ] Step 1: Write `zhishui.py` with a `Zhishui` class holding a `requests.Session`, a `_csrf()` that calls `GET /csrf/`, and `_request(method, path, json=None, params=None)` that ensures CSRF cookie/header, retries once on failure. Public methods: `servers()`, `search(username, server, pvp_type="3", page_size=20, cursor=0)`, `top(**params)`, `popular(**params)`, `popular_matchup(**params)`, `popular_detail(name, **params)`, `equip(kungfu, data)`, `daily(daily_id)`, `detail(payload)`.
- [ ] Step 2: Write `requirements.txt`:
```
mcp>=1.0
requests>=2.31
```
- [ ] Step 3: Live smoke `python3 -c ...` from local machine: `servers()` and `search("云晚归","电信区-唯我独尊")` return `code==1` and non-empty `history_info`. Confirm output.
- [ ] Step 4: Commit.

### Task 2: unua client-proof client
**Files:** Create `tools/jx3-mcp/unua.py`
- [ ] Step 1: Implement `sha256_hex`, `keystream`, `b64url_xor`, `ClientProof` (fetch/cache proof with 60s safety margin and clock offset), `signed_headers(method, url, body)`. Implement `Unua` with `_post(path, payload)` handling 403-refresh retry, and `_get(path, params)`. Public methods mirroring the endpoint list above; each sends the exact payload keys from the contract.
- [ ] Step 2: Live smoke from local machine: `unua.servers()` and `unua.player_home_page("云晚归","电信区-唯我独尊")` return HTTP 200 with data (not `403`). Confirm.
- [ ] Step 3: Commit.

### Task 3: FastMCP server + smoke test
**Files:** Create `tools/jx3-mcp/server.py`, `tools/jx3-mcp/test_smoke.py`
- [ ] Step 1: `server.py`: `FastMCP("jx3")`, instantiate both clients, define tools (each with typed args and docstring): `jx3_servers`, `jx3_record`, `jx3_leaderboard`, `jx3_popular_comps`, `jx3_popular_matchup`, `jx3_popular_detail`, `jx3_equip`, `jx3_daily`, `jx3_detail`, `jx3_unua_servers`, `jx3_unua_player_home`, `jx3_unua_match_detail`, `jx3_unua_match_replay`, `jx3_unua_indicator`, `jx3_unua_person_basic`, `jx3_unua_person_num`, `jx3_unua_season_highest`, `jx3_unua_recent_comps`, `jx3_unua_equip`, `jx3_unua_rank_top1000`, `jx3_unua_jjc_stats`, `jx3_unua_kungfu_distribution`, `jx3_unua_rank_time_tags`. `mcp.run(transport="stdio")`.
- [ ] Step 2: `test_smoke.py`: call every client method once against live sites, assert 200/no error, print short summary. Run `python3 test_smoke.py` locally; fix any payload mismatch.
- [ ] Step 3: Commit.

### Task 4: Deploy to 120 + register with Hermes
**Files:** remote only (`/opt/jx3-mcp/`), plus `tools/jx3-mcp/README.md`
- [ ] Step 1: `ssh root@example.com 'mkdir -p /opt/jx3-mcp'`, `scp tools/jx3-mcp/*.py requirements.txt root@example.com:/opt/jx3-mcp/`.
- [ ] Step 2: `python3 -m venv /opt/jx3-mcp/venv && /opt/jx3-mcp/venv/bin/pip install -r /opt/jx3-mcp/requirements.txt`.
- [ ] Step 3: Run smoke test on server; confirm both sources reachable and all tools return data.
- [ ] Step 4: `hermes mcp add jx3 --command /opt/jx3-mcp/venv/bin/python --args /opt/jx3-mcp/server.py` (stdio → no port, local-only). Verify `hermes mcp list` and `hermes mcp test jx3`.
- [ ] Step 5: Write README with deploy/update + `hermes mcp add` lines; commit.

### Task 5: End-to-end verification
- [ ] Step 1: From a Hermes session on 120, ask it to query a real character (云晚归 @ 电信区-唯我独尊) and confirm it calls `jx3_record` / `jx3_unua_player_home` and returns match list.
- [ ] Step 2: Confirm no TCP listener opened (`ss -ltnp | grep jx3` empty) and the process is a child of Hermes (local-only satisfied).
- [ ] Step 3: Write final verification notes into the spike doc.
