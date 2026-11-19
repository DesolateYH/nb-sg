"""JX3 JJC (名剑大会) 战绩查询 MCP server.

Run over stdio: only the Hermes process that spawns this can talk to it, so no
network listener is opened and no other host can connect.

Data sources:
  - zhishui.cc  (primary): full match history + per-mode performance indicators.
  - jx3.unua.top (enhancement): match detail/replay, indicators, rankings, etc.

All tools return the source's raw JSON so no information is lost.
"""

from mcp.server.fastmcp import FastMCP

from unua import Unua
from zhishui import Zhishui

mcp = FastMCP("jx3")

z = Zhishui()
u = Unua()


# ---------------------------------------------------------------------------
# zhishui.cc — primary source
# ---------------------------------------------------------------------------
@mcp.tool()
def jx3_servers() -> list:
    """列出全部游戏大区与服务器，返回 [{zone, server, full_name}]。

    查询角色时 server 参数用 full_name，例如 "电信区-唯我独尊"。
    """
    return z.servers()


@mcp.tool()
def jx3_record(
    username: str,
    server: str,
    pvp_type: str = "3",
    page_size: int = 20,
    cursor: int = 0,
    global_id: str | None = None,
    person_id: str | None = None,
    match_time: str | None = None,
) -> dict:
    """查询指定角色的 JJC 战绩（主接口，返回最完整信息）。

    username: 角色名；server: 完整"区-服"名，如 "电信区-唯我独尊"（先用 jx3_servers 查）。
    pvp_type: "2"=2v2, "3"=3v3(默认), "5"=5v5。cursor/page_size 用于翻页。
    返回 data.history_info[] 为逐场战绩（胜负/MMR变化/心法/MVP/时间/时长），
    data.role_person_info 为汇总表现。code=2 表示同名角色，需从 role_list 中确认。
    """
    return z.search(
        username, server, pvp_type, page_size, cursor, global_id, person_id, match_time
    )


@mcp.tool()
def jx3_leaderboard(pvp_type: str = "3", params: dict | None = None) -> dict:
    """zhishui 排行榜。params 可传 kungfu/limit/week 等额外筛选参数。"""
    params = dict(params or {})
    params.setdefault("pvp_type", pvp_type)
    return z.top(**params)


@mcp.tool()
def jx3_popular_comps(pvp_type: str = "3", params: dict | None = None) -> dict:
    """热门 3v3 配队/奇穴强度统计（基于近期对局样本）。"""
    params = dict(params or {})
    params.setdefault("pvp_type", pvp_type)
    return z.popular(**params)


@mcp.tool()
def jx3_popular_matchup(
    team1: str, team2: str, pvp_type: str = "3", params: dict | None = None
) -> dict:
    """两套 3v3 阵容的对位模拟/克制关系。

    team1/team2 为逗号分隔的 3 个心法名，如 "天策,藏剑,奶秀"。
    """
    params = dict(params or {})
    params.setdefault("pvp_type", pvp_type)
    params["team1"] = team1
    params["team2"] = team2
    return z.popular_matchup(**params)


@mcp.tool()
def jx3_popular_detail(name: str, params: dict | None = None) -> dict:
    """某个热门配队的奇穴详情。name 来自 jx3_popular_comps。"""
    params = dict(params or {})
    params.setdefault("pvp_type", "3")
    return z.popular_detail(name, **params)


@mcp.tool()
def jx3_equip(kungfu: str, data) -> dict:
    """按心法查询装备数据（data 为站点所需的结构化数据）。"""
    return z.equip(kungfu, data)


@mcp.tool()
def jx3_daily(daily_id) -> dict:
    """每日走势数据。"""
    return z.daily(daily_id)


@mcp.tool()
def jx3_detail(payload: dict) -> dict:
    """zhishui 通用 POST /detail/ 查询，payload 原样透传。"""
    return z.detail(payload)


# ---------------------------------------------------------------------------
# jx3.unua.top — enhancement source (client-proof signed)
# ---------------------------------------------------------------------------
@mcp.tool()
def jx3_unua_servers() -> dict:
    """unua 站点的服务器列表（含 text/value 映射）。"""
    return u.servers()


@mcp.tool()
def jx3_unua_player_home(
    role_name: str,
    server: str,
    mode: str = "3v3",
    cursor: int = 0,
    roleid: str | None = None,
    global_role_id: str | None = None,
    person_id: str | None = None,
    match_id: str | None = None,
    match_mode: str | None = None,
    kungfu: str | None = None,
    zone: str | None = None,
    force_refresh: bool = False,
) -> dict:
    """unua 角色主页：档案、各模式战绩、近期对局列表（可翻页）。

    server 用 "电信区-唯我独尊" 这类完整名或裸服名均可；mode: 2v2/3v3/5v5。
    """
    return u.player_home_page(
        role_name, server, mode, cursor, global_role_id, None, person_id, roleid,
        match_id, match_mode, kungfu, zone, False, force_refresh,
    )


@mcp.tool()
def jx3_unua_match_detail(match_id: str, mode: str | None = None) -> dict:
    """单场对局详情：地图、胜负、MVP、双方队伍等。match_id 来自战绩列表。"""
    return u.match_detail(match_id, mode)


@mcp.tool()
def jx3_unua_match_replay(match_id: str, mode: str | None = None) -> dict:
    """单场对局回放数据（时间轴、技能、玩家表现）。"""
    return u.match_replay(match_id, mode)


@mcp.tool()
def jx3_unua_indicator(
    role_id: str, server: str, zone: str, role_name: str, mode: str = "3v3"
) -> dict:
    """角色表现指标补充数据（含 global_role_id 等来源信息）。"""
    return u.player_indicator(role_id, server, zone, role_name, mode)


@mcp.tool()
def jx3_unua_person_basic(
    person_id: str | None = None,
    role_name: str | None = None,
    server: str | None = None,
    zone: str | None = None,
    role_id: str | None = None,
    global_role_id: str | None = None,
    kungfu: str | None = None,
) -> dict:
    """角色对应的实名(person)基础信息。"""
    return u.player_person_basic(
        person_id, role_name, server, zone, role_id, None, global_role_id, None, kungfu
    )


@mcp.tool()
def jx3_unua_person_num(person_num: str) -> dict:
    """按 personNum 反查角色。"""
    return u.player_person_num(person_num)


@mcp.tool()
def jx3_unua_season_highest(global_role_id: str, mode: str = "3v3") -> dict:
    """赛季最高分/最高段位。"""
    return u.player_season_highest(global_role_id, mode)


@mcp.tool()
def jx3_unua_recent_comps(role_name: str, server: str, mode: str = "3v3") -> dict:
    """近期配队分析。注意：unua 此接口需要站点登录，匿名调用可能返回 401。"""
    return u.player_recent_comps(role_name, server, mode)


@mcp.tool()
def jx3_unua_equip(equips: list, kungfu: str | None = None) -> dict:
    """装备详情（equips 为装备标识列表）。"""
    return u.equip_detail(equips, kungfu)


@mcp.tool()
def jx3_unua_rank_top1000(
    pvp_type: str | None = "3",
    time_type: str | None = None,
    time_value: str | None = None,
    hei_ma_bang: bool = False,
) -> dict:
    """unua 前 1000 排行榜。time_type/time_value 可用 jx3_unua_rank_time_tags 查。"""
    return u.rank_top1000(time_type, time_value, pvp_type, hei_ma_bang)


@mcp.tool()
def jx3_unua_rank_time_tags(refresh: bool = False) -> dict:
    """排行榜可用的周/月/赛季时间标签。"""
    return u.rank_time_tags(refresh)


@mcp.tool()
def jx3_unua_jjc_stats(params: dict | None = None) -> dict:
    """JJC 强度统计（分段、门派、胜负等）。params 可传 pvp_type 等筛选参数。"""
    return u.rank_jjc_stats(**(params or {}))


@mcp.tool()
def jx3_unua_kungfu_distribution(type: str = "3c", mode: str = "summary", limit: int = 5) -> dict:
    """门派分布统计。type: 2c/3c/5c。"""
    return u.rank_kungfu_distribution(type, mode, limit)


if __name__ == "__main__":
    mcp.run(transport="stdio")
