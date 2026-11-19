# JX3 JJC 战绩 MCP Server

让本地 Hermes 查询剑网三名剑大会(JJC)战绩与相关数据。

## 架构

- **stdio 传输**：MCP server 由 Hermes 作为子进程启动，没有 TCP 监听端口，
  因此只有本机、且只有启动它的 Hermes 能连接 —— 满足"只允许本地 Hermes 连接"。
- **双数据源**：
  - `zhishui.cc`（主）：CSRF + `/api/jx3/`，返回逐场战绩 + 汇总表现、排行榜、配队。
  - `jx3.unua.top`（增强）：逆向其 `client-proof` 握手，返回对局详情/回放、指标、赛季最高、排行榜等。

## 文件

- `zhishui.py` / `unua.py` — 两个站点的 HTTP 客户端。
- `server.py` — FastMCP 入口，23 个工具。
- `test_smoke.py` — 通过真实 stdio 协议跑一遍工具（直连真实站点，无 mock）。
- `requirements.txt` — `mcp<2`、`requests`。

## 部署到 120（root / 公钥）

```bash
ssh root@example.com 'mkdir -p /opt/jx3-mcp'
scp *.py requirements.txt root@example.com:/opt/jx3-mcp/
ssh root@example.com '
  python3 -m venv /opt/jx3-mcp/venv &&
  /opt/jx3-mcp/venv/bin/pip install -r /opt/jx3-mcp/requirements.txt &&
  cd /opt/jx3-mcp && ./venv/bin/python test_smoke.py
'
```

## 注册到 Hermes

```bash
hermes mcp add jx3 \
  --command /opt/jx3-mcp/venv/bin/python \
  --args /opt/jx3-mcp/server.py
hermes mcp list
hermes mcp test jx3
```

## 常用工具

| 工具 | 用途 |
|---|---|
| `jx3_servers` | 列出"区-服"全名，`jx3_record` 的 `server` 参数从这里取 |
| `jx3_record` | **核心**：角色 JJC 战绩（胜负/MMR/心法/MVP/时间），支持分页 |
| `jx3_leaderboard` / `jx3_unua_rank_top1000` | 排行榜 |
| `jx3_popular_comps` / `jx3_popular_matchup` | 热门配队与对位模拟 |
| `jx3_unua_player_home` | 角色主页（档案 + 各模式战绩 + 近期对局） |
| `jx3_unua_match_detail` / `jx3_unua_match_replay` | 单场对局详情 / 回放 |
| `jx3_unua_indicator` / `..._season_highest` / `..._person_basic` | 指标 / 赛季最高 / 实名信息 |

`pvp_type` / `mode`：2=2v2，3=3v3，5=5v5。

## 已知限制

- `jx3_unua_recent_comps` 需要 unua 站点登录（匿名返回 401）。
- 两站均为非官方、数据来自推栏，可能滞后/限流；`jx3.unua.top` 的 client-proof
  与前端版本绑定，站点更新后若出现 403，需重新同步算法（见 `unua.py`）。

## 更新

改完代码后重跑上面的 `scp` + `test_smoke.py` 即可；stdio server 每次由 Hermes
重新启动，无需重启守护进程。
