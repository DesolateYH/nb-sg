"""Live smoke test: spawn the MCP server over stdio and call every tool.

Uses real remote sites (no mocks) — the sites ARE the spec. Run:
    .venv/bin/python test_smoke.py
"""

import asyncio
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

NAME = "云晚归"
SERVER = "电信区-唯我独尊"
MATCH_ID = "272925822"


async def main():
    params = StdioServerParameters(
        command=sys.executable,
        args=["server.py"],
    )
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            tools = await session.list_tools()
            print(f"registered tools: {len(tools.tools)}")

            calls = [
                ("jx3_servers", {}),
                ("jx3_record", {"username": NAME, "server": SERVER, "page_size": 2}),
                ("jx3_leaderboard", {"pvp_type": "3"}),
                ("jx3_popular_comps", {"pvp_type": "3"}),
                ("jx3_popular_matchup", {"team1": "天策,藏剑,奶秀", "team2": "纯阳,万花,七秀"}),
                ("jx3_unua_servers", {}),
                ("jx3_unua_player_home", {"role_name": NAME, "server": SERVER}),
                ("jx3_unua_match_detail", {"match_id": MATCH_ID}),
                ("jx3_unua_match_replay", {"match_id": MATCH_ID}),
                ("jx3_unua_rank_time_tags", {}),
                ("jx3_unua_rank_top1000", {"pvp_type": "3"}),
                ("jx3_unua_jjc_stats", {"pvp_type": "3"}),
                ("jx3_unua_kungfu_distribution", {"type": "3c"}),
            ]
            failed = 0
            for name, args in calls:
                try:
                    res = await session.call_tool(name, args)
                    content = res.content[0].text if res.content else ""
                    is_error = res.isError or '"success":false' in content
                    flag = "ERROR" if is_error else "ok"
                    print(f"  [{flag}] {name}: {content[:110]}")
                    failed += 1 if is_error else 0
                except Exception as e:  # noqa: BLE001
                    failed += 1
                    print(f"  [EXC ] {name}: {type(e).__name__} {e}")
            print(f"\ncompleted, failures={failed}")
            return failed


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
