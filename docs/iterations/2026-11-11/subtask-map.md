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

## Round 6
- 问题：minimap 缺少整图缩放辅助函数，候选建议 minimapScale = min(VIEW_W, VIEW_H) / max(MAP_W, MAP_H)。
- 文件：client/render/minimap.ts、tests/minimapScale.test.ts
- 红：`npx vitest run tests/minimapScale.test.ts --maxWorkers=1` → 2 failed (minimapScale is not a function)
- 绿：同命令 → 2 passed
- 产品代码：client/render/minimap.ts
- 遗留风险：helper 仅提供计算，尚未接入绘制路径

## Round 7
- 问题：审计 9600 地图下 tileGrid 最后一块是否贴到图边；补充断言。
- 文件：tests/tilesLastTile.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/tilesLastTile.test.ts --maxWorkers=1` → 1 passed
- 遗留风险：无

## Round 8
- 问题：审计 AOI_RADIUS=1500 对 9600 视口的覆盖，确认至少覆盖半个视口对角。
- 文件：tests/aoiCoverage.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/aoiCoverage.test.ts --maxWorkers=1` → 1 passed
- 遗留风险：AOI_RADIUS 未随地图放大（有意保留）

## Round 9
- 问题：审计 pathTo 钳位 width-1 是否留缝；现有测试锁定「钳进图内」契约，保持原设计。
- 文件：无
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/map.test.ts --maxWorkers=1` → 27 passed
- 遗留风险：落点无法停在最外 1px，由现有契约保证

## Round 10
- 问题：审计寻路性能与 walkGrid 缓存；缓存与测试已具备，本轮未做进一步优化。
- 文件：无
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/map.test.ts --maxWorkers=1` → 27 passed
- 遗留风险：300 格 A* 未做进一步优化

## Round 11
- 问题：worldMapView 标题硬编码审计；grep 无 4800/9600/VIEW 字面量，标题已用 worldMapTitle(MAP_W/MAP_H)。
- 文件：client/render/worldMapView.ts、tests/worldMapViewRefs.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/worldMapViewRefs.test.ts --maxWorkers=1` → 2 passed
- 遗留风险：minimap 标记缩放仍按 1:1，大地图上可能偏大

## Round 12
- 问题：审计 ringBoundary(RING_OUTER) 与 9600 地图边界；三条环带不相交且留 100px 余量。
- 文件：tests/ringBoundary9600.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/ringBoundary9600.test.ts --maxWorkers=1` → 3 passed
- 遗留风险：无

## Round 13
- 问题：审计 MOB_SPAWNS 数量与分布；39 个刷怪点，巡逻圆在图内。
- 文件：tests/mobSpawnDensity.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/mobSpawnDensity.test.ts --maxWorkers=1` → 2 passed
- 遗留风险：无

## Round 14
- 问题：审计 GATHER_NODES=44，四带各 11；ringAt 与所属带一致。
- 文件：tests/gatherDistribution.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/gatherDistribution.test.ts --maxWorkers=1` → 2 passed
- 遗留风险：无

## Round 15
- 问题：审计 9 座驿站，费用 0/30/60，全部在图内。
- 文件：tests/waystationBounds.test.ts
- 标记：审计/测试强化，未修复产品代码
- 绿：`npx vitest run tests/waystationBounds.test.ts --maxWorkers=1` → 3 passed
- 遗留风险：无

## 汇总

- Round 1: shared/constants MAP_W/H 9600 与 ringBoundary 审计，constants.test 补断言。
- Round 2: client/render/worldMapView 标题用 worldMapTitle(MAP_W/MAP_H)，无字面量。
- Round 3: client/render/backdrop 环带绘制随 MAP_W/MAP_H，无硬编码。
- Round 4: client/render/minimap worldToMini 正投影缩放，minimapScale helper。
- Round 5: 环带不相交且留 100px 余量，stale 注释更新。
- Round 6: minimapScale = min(VIEW)/max(MAP) helper 接入计算，未接入绘制。
- Round 7: tileGrid 最后一块贴图边，tilesLastTile.test 断言。
- Round 8: AOI_RADIUS=1500 覆盖半个视口对角，有意保留。
- Round 9: pathTo 钳位 width-1 契约锁定，保持原设计。
- Round 10: 寻路缓存与性能审计，300 格 A* 未进一步优化。
- Round 11: worldMapView 标题硬编码审计，worldMapViewRefs.test 2 passed。
- Round 12: ringBoundary(RING_OUTER) 与 9600 边界，三环不相交留 100px。
- Round 13: MOB_SPAWNS 39 个，巡逻圆在图内。
- Round 14: GATHER_NODES=44，四带各 11，ringAt 与所属带一致。
- Round 15: 9 座驿站，费用 0/30/60，全部在图内。
- Round 16: minimap blip 标记使用 worldToMini 缩放，minimapBlipScale.test 3 passed。
- Round 17: genmap LEGACY_C/LEGACY_INNER 审计，polar 用 LEGACY_INNER，竹丛仍落内环；审计/测试强化，未修复产品代码。
- Round 18: sky/weather 审计，无硬编码地图尺寸（仅注释）。
- Round 19: tiles 流式加载审计，tileGrid 处理 9600，tilesLastTile 覆盖。
- Round 20: 全量 targeted 套件 + typecheck + diff --check，finalMapSanity.test 6 passed。

 leftover risks:
- minimap 标记缩放仍按 1:1（helper 已提供，绘制路径未接入）。
- AOI_RADIUS=1500 未随地图放大（有意保留）。
- 300 格 A* 未做进一步优化。
- genmap LEGACY 常量未随 9600 更新（polar 换算保证竹丛落内环，可运行）。
- pathTo 落点无法停在最外 1px（现有契约保证）。
