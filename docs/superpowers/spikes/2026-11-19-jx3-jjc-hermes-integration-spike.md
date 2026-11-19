# Spike: Hermes(120) 能否接入两个 JX3 PVP 站点查询指定角色 JJC 战绩，以及用 MCP 还是 Skill

- **日期 / owner**：2026-11-19 / 当前会话
- **背景**：用户想在 120 服务器的 Hermes 上，通过 `jx3.unua.top` 与 `zhishui.cc` 查询指定角色的名剑大会（JJC）战绩，需决定接入形态（MCP / Skill）。
- **要做的决策**：用哪种形态接入；以哪个站点为主数据源。
- **timebox**：计划 ~1h ｜ 实际 ~40min

## 做法（最小实验）
- 抓取两站前端产物，逆向其 HTTP API；用 curl 实测 CSRF / client-proof 握手与战绩查询。
- 核对 Hermes Agent 的 MCP / Skill 支持（`~/.hermes/config.yaml`、`hermes mcp|skills --help`、superpowers hermes-tools 映射）。
- 代码为一次性探路，未并入任何主干。

## 结论（直接回答问题）

**能查，但两站难度天差地别；推荐用「薄 MCP server」接入，数据源以 `zhishui.cc` 为主。**

### 1) 两站都能拿到 JJC 战绩，但实现方式完全不同

| 站点 | 技术栈 | 战绩 API | 反爬 | 实测 |
|---|---|---|---|---|
| `zhishui.cc` | Vue SPA（Vite） | 私有 Django 风格 `/api/jx3/`：`POST /api/jx3/search/` | 仅 CSRF cookie + `X-CSRFToken` 头 | ✅ 完整跑通 |
| `jx3.unua.top` | Next.js | `/api/player/home-page`、`/api/match/detail` 等 | **client-proof**：SHA-256 握手 + 按 token 随机化的 header 别名 + 匿名配额 | ⚠️ 直连 403，可逆向但脆弱 |

- 证据｜🔗外部+🔎调研（`zhishui.cc`）：
  - `GET /api/jx3/csrf/` → `Set-Cookie: csrftoken=...`
  - `POST /api/jx3/search/`，头 `X-CSRFToken: <token>`，body `{"username":"云晚归","server":"电信区-唯我独尊","pvp_type":"3","cursor":0,"page_size":5}`
  - 返回 `code:1, data.history_info[]`（每条含 `match_id/won/start_time/kungfu/total_mmr/mmr增量/mvp/pvp_type/time_count`）+ `data.role_person_info`（mmr、胜场、总场、MVP、分段表现指标）。
  - 辅助端点：`GET /api/jx3/rest/server/`（服务器列表）、`GET /api/jx3/top/`（排行榜）、`POST /api/jx3/detail/`、`GET /api/jx3/daily/`。
  - `pvp_type`：2=2v2，3=3v3，5=5v5。
- 证据｜🔎调研（`jx3.unua.top`）：
  - `GET /api/client-proof` → `{token, expiresAt, serverTimeMs, kid, dailySalt, headerAliases}`，header 名按 token 随机（如 `x-jx3-cp-61afc...`）。
  - 请求体需 SHA-256 keystream 异或加密 + 自定义 proof 头；无 proof 直连 `POST /api/player/home-page` 返回 `403 {"error":{"code":"AUTHORIZATION_ERROR","message":"Client proof invalid"}}` + `x-client-proof-refresh: 1`。
  - 存在匿名配额（401 `anon-quota`），且算法绑定当前前端版本，站点更新即失效。
- 强度：**强**（两站均本次实测）。

### 2) MCP vs Skill：选 MCP

- Hermes 两者都支持：`hermes mcp add/serve/list/test`、`mcp__server__tool` 命名；skill 为 `skill_view("...")` + markdown 指令文件。证据｜🔗外部（`~/.hermes/config.yaml`、`hermes mcp --help`、superpowers `references/hermes-tools.md`）。
- 决定性因素：**查询需要真实的 HTTP 握手逻辑**——`zhishui.cc` 要维护 cookie jar + CSRF 头，`jx3.unua.top` 要算 SHA-256 proof + 处理随机 header 与 403 重试。Hermes 的 `web_extract(urls=[...])` 只是简单 GET 抓取，**做不了**这些。纯 skill 只能靠 `terminal` 每次现拼 curl，脆弱、费 token、无法可靠复用。
- MCP 把握手/缓存/限流/错误归一化封装一次，暴露稳定类型化工具（如 `jx3_query_record(username, server, pvp_type)`），跨会话/渠道复用，是「接入外部站点」的正解。
- Skill 不是必需；可选做一个很小的 skill 仅用于约定调用规范（服务器列表、pvp_type 映射、输出格式），属于锦上添花。

## 发现的风险 + 缓解
- **数据源非官方**：两站数据均来自推栏抓取，可能滞后/限流/随时变更。→ 低 QPS、加缓存、监控失效。
- **私有 API 无契约保证**：前端产物带 hash，接口可能无通知变更。→ 固化调用参数 + 定期回归测试。
- **`jx3.unua.top` client-proof 是移动靶**：逆向可行但成本高、易碎。→ 不作为主数据源；只有需要其更丰富字段（对局详情/回放/配队）时再投入。
- **匿名配额**：高频查询可能被限。→ 缓存 + 退避。
- **部署位置**：用户指定「120 服务器」，本次未见该机器访问方式（SSH 无 120 host）。→ 需确认部署目标与环境（MCP server 跑在哪、Hermes 如何 `mcp add`）。

## 实施与验证（2026-11-19 当日完成）
- 方案已落地：`tools/jx3-mcp/`（Python FastMCP，23 个工具），已部署到 `example.com:/opt/jx3-mcp/`。
- 注册方式：`hermes mcp add jx3 --command /opt/jx3-mcp/venv/bin/python --args /opt/jx3-mcp/server.py`，23/23 工具启用。
- 本地约束验证：server 走 **stdio**（由 Hermes 拉起的子进程），`ss -ltnp | grep jx3` 为空 → 无 TCP 监听，只有本机 Hermes 能调用。
- 端到端验证：在 120 的 Hermes 会话中问「查询 云晚归 @ 电信区-唯我独尊 3v3 战绩」，模型调用 `jx3_record` 正确返回 3 场战绩（胜/MMR +4/+5/+6/心法天策）+ 汇总（2850、107 场 100 胜、57 MVP、排名 1）。
- `jx3.unua.top` 的 client-proof 已成功逆向并实测：对局详情/回放/指标/排行榜等 9+ 端点均 200；`recent-comps` 需站点登录（401），工具保留并注明。
- 详细计划见 `docs/superpowers/plans/2026-11-19-jx3-mcp-server.md`，部署说明见 `tools/jx3-mcp/README.md`。

## 下一步（已完成，以下为后续维护）
- 站点前端更新导致 client-proof 失效（403）时，同步 `tools/jx3-mcp/unua.py` 算法。
- 若要 `recent-comps`，需为 unua 站点补登录态（用户明确说 MCP 不需鉴权，故当前保持匿名）。
