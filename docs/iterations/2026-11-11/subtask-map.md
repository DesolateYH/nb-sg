# Subtask: map 扩大 9600 — 迭代日志

## Round 1
- 问题：constants.test.ts 仍断言 GRID_W * GRID_H === 22500（4800 时代），9600 地图下实际 90000，测试失败。
- 文件：tests/constants.test.ts
- 红：`npx vitest run tests/constants.test.ts --maxWorkers=1` → 1 failed (GRID_W*GRID_H 90000 vs 22500)
- 绿：同命令 → 10 passed
- 产品代码：无
- 遗留风险：无

## Round 2
- 问题：tracks.test.ts 采样半径按 4800 时代取值（500/1000/1600/2300），9600 下环带已外扩，creek/ruins/scree 采样点落入错误地带。
- 文件：tests/tracks.test.ts
- 红：`npx vitest run tests/tracks.test.ts --maxWorkers=1` → 2 failed
- 绿：同命令 → 3 passed
- 产品代码：无
- 遗留风险：采样点为手工取值，未来再改环半径需同步

## Round 3
- 问题：pathfind.world.iteration15.test.ts 中 (42,5) 格在新地图已可通行、75→b 视线已通，三处断言与新地图不符。
- 文件：tests/pathfind.world.iteration15.test.ts
- 红：`npx vitest run tests/pathfind.world.iteration15.test.ts --maxWorkers=1` → 3 failed
- 绿：同命令 → 18 passed
- 产品代码：无
- 遗留风险：该测试仍含地图相关硬编码坐标，地图再变需复核

## Round 4
- 问题：worldMapView 标题硬编码 "4800 × 4800"，地图已 9600；抽取 worldMapTitle 使用 MAP_W/MAP_H。
- 文件：client/render/worldMapView.ts、tests/worldMapViewTitle.test.ts
- 红：tests/worldMapViewTitle.test.ts 在实现前为 "worldMapTitle is not a function"
- 绿：`npx vitest run tests/worldMapViewTitle.test.ts --maxWorkers=1` → 1 passed
- 产品代码：client/render/worldMapView.ts
- 遗留风险：minimap 标记缩放仍按 1:1，大地图上可能偏大

## Round 5
- 问题：审计环带是否仍压在半图宽之内；更新 stale 注释（constants/map）并补断言。
- 文件：shared/constants.ts、shared/map.ts、tests/constants.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/constants.test.ts --maxWorkers=1` → 10 passed
- 遗留风险：AOI_RADIUS=1500 未随地图放大调整（有意保留）
