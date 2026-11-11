# 扩大地图到 9600×9600 — 设计文档

**日期**：2026-11-11
**目标**：把巴郡东郊地图从 4800×4800 扩大到 9600×9600（面积 4 倍），以 20 轮自主迭代完成，每 5 轮一批 commit，最终合并回主分支。

## 背景

当前地图 4800×4800 是从 2400×2400 扩大而来的（见 `shared/constants.ts` 注释）。四带（竹林/溪谷/古迹/乱石岗），39 个刷怪点，生成器 `scripts/genmap.mjs` 负责按地带定位、净空推挤、填平孤岛。`tests/map.test.ts` 三条硬约束：从中心村可达全部刷怪点且零孤岛；巡逻圆全程可通行；怪种与所在环对应。

## 范围与非目标

- **在范围**：常量、分带半径、生成器输出、渲染/AOI/pathfind/测试中写死的坐标与断言、刷怪点/驿站/采集点密度。
- **不在范围**：官方数值、数据库 schema、依赖升级、部署、远程访问。不改 gameplay 数值（伤害、移速等）。

## 三阶段

### 阶段 0 — 基础扩大（种子轮，单次提交）

1. `shared/constants.ts`：
   - `MAP_W/H`：4800 → 9600
   - `CENTER_X/Y`：2400 → 4800
   - `RING_INNER/MID/OUTER`：750/1350/1950 → 1500/2700/3900（按半图宽比例 1950/2400 = 0.8125 放大；振幅上限 3900×1.16 = 4524 < 4800 ✓，留 276 px）
   - `GRID_W/H` 自动 = 300（9600/32）
   - `MOB_COUNT` 更新为 genmap 输出的 spawns.length
2. 重跑 `scripts/genmap.mjs`，把新 obstacles / MOB_SPAWNS / gather nodes / waystations 字面量写回 `shared/map.ts` 与 `shared/mobs.ts`。
3. 跑 `map.test.ts` + `typecheck`，保证基础通过。

### 阶段 1 — 20 轮自主迭代

每轮协议（同 `docs/iterations/2026-11-10/plan.md`）：审计当前代码 → 选一个真实可复现、低风险的问题/改进 → 先写失败回归跑红 → 最小修复 → 定向 vitest 跑绿 → 记日志。无安全修复空间时做场景回归审计并明确标记。

候选池：
- 写死 4800/2400 的测试断言与坐标（map.test、sim.move、sim.respawn、render 等）
- 渲染分块（tiles）、minimap、worldMapView 在 9600 下的表现
- AOI 裁剪（AOI_RADIUS=1500 不变，怪密度变化）
- 刷怪点密度 / 巡逻圆 / 驿站 / 采集点分布合理性
- pathfind 性能（150→300 格）、aStar、walkGrid 缓存
- genmap.mjs 里 LEGACY_C/LEGACY_INNER 等旧常量是否需更新
- 中心村四个正方向 300px 通道、出生点净空
- 中心村驿与驿站搜索在 9600 下的可行性

日志目录：`docs/iterations/2026-11-11/`，每轮追加到 `subtask-map.md`（或按轮拆分）。

### 阶段 2 — 集中验证与合并

- 集中跑 map.test + pathfind + sim + render + typecheck + git diff --check
- 合并 `iterate/2026-11-11-map` → 主分支

## 执行环境

- 独立 worktree：`iter-20261111-map`，分支 `iterate/2026-11-11-map`
- 模型：`opencode-go/longcat-2.5-free`（与上次一致）
- Commit 粒度：每 5 轮一批

## 风险与注意事项

- genmap.mjs 的 LEGACY_C=1200/LEGACY_INNER=550 是基于旧 2400 图的极坐标换算；RING_* 放大后 polar 的 f 比例仍有效，但需跑通验证，必要时更新。
- RING_OUTER 振幅 ±16% 在 9600 下最大 4524，留 276 px；若 genmap 报「这个方位的乱石岗太窄」需调整 MARGIN 或振幅。
- 中心村院墙偏移（相对出生点）不随图放大而缩放，保持不变。
- 测试里写死坐标（如 `pathTo(MAP, 300, 300, 2100, 2100)`）需按新尺寸调整或改为相对坐标。

## 验收标准

- `npm run typecheck` 通过
- `npx vitest run tests/map.test.ts` 全绿
- `git diff --check` 无空白错误
- 地图渲染无明显空白/错位（smoke 验证）