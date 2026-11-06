# 15 寻路和视野：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-15-20261106`。
- 文件边界：`shared/pathfind.ts`、`shared/aoi.ts`、`tests/aoi.test.ts`、本任务专用寻路新测试，以及本日志。
- 依赖：将 `/Users/ws.qiu/orca/projects/nb-sg/node_modules` 软链到当前工作区，未安装或升级依赖。
- 执行方式：本会话负责人串行派出三个子任务，子任务不提交，由负责人审查、验证并本地提交；不访问远端、生产或部署。
- 初始基线（负责人实跑）：`npx vitest run --maxWorkers=1 tests/sim.pathfind.test.ts tests/map.test.ts tests/aoi.test.ts`，3 文件、54 测试通过；`npm run typecheck` 退出 0。

## 第1轮：合法边缘和视线平滑安全

**结论：审计/测试强化，未修复产品代码。**

### 审计依据与取舍

- 已读取本工作区 `CLAUDE.md` 和 `docs/iterations/2026-11-06/plan.md`。
- `shared/map.ts` 的 `pathTo` 用 `lineOfSight` 做直连早退，`stringPull` 用同一函数省略路径中间点；这些调用的格坐标来自 `cellOf`。因此重点是合法网格上被允许的格心直线是否穿过阻挡格，以及最外一行/列的合法端点是否被错误排除。
- `shared/pathfind.ts` 已先判断两端越界，每步检查当前格；斜步额外检查两个正交侧格，避免斜穿墙角。
- Bresenham 在部分斜率和障碍分布下有方向差异，但“两个方向都应可见”不是现有契约；保守地多拒绝一条线不能独立证明穿墙缺陷。没有以方向差异为理由改算法，也没有增加理论异常输入防御。

### 实际变更

- 新建 `tests/pathfind.iteration15.test.ts`，增加 8 项测试。
- 覆盖单格、单行、单列和含最外一行/列的空网格，遍历任意合法起终点；覆盖贴最外行/列的障碍、角落斜缝、越界端点折回数组其他行的风险。
- 使用独立的线段与格子内部相交判据，不复用 Bresenham 的步进逻辑；穷举 4×4 网格的 16 种单障碍位置和 256 对有向端点，共 4096 个场景，检查每条获准直线均未穿过障碍内部。
- 未修改 `shared/pathfind.ts`、`shared/map.ts` 或已有测试文件。

### 真实验证

- 红测：无。新场景首次运行即通过，未发现可安全修复的产品缺陷，未制造失败。
- 命令：`npx vitest run --maxWorkers=1 tests/pathfind.iteration15.test.ts tests/sim.pathfind.test.ts tests/map.test.ts`。
- 退出码：0。
- 输出摘要：`Test Files 3 passed (3)`；`Tests 51 passed (51)`；`Duration 8.32s (transform 479ms, setup 0ms, import 1.10s, tests 1.17s, environment 0ms)`。
- 负责人复核：审查新增测试的独立几何判据、输入范围和断言覆盖后，以同一命令复跑，3 文件、51 测试通过，耗时 3.72s；`git diff --check` 通过。
- 本地提交：`test(寻路): 固化合法边缘的格心视线安全边界`（提交 SHA 在最终交付中汇总）。

### 验证边界

- 小网格穷举是有意义的回归场景，不是对任意尺寸或任意世界坐标端点的形式化证明。
- 负责人另行复现了范围外的世界坐标问题：`pathTo(BAJUN_EAST, 1345, 159, 1409, 191)` 仅返回终点，起终格是 `(42,4) -> (44,5)`，但实际直线采样穿过不可通行的 `(42,5)`；`shared/map.ts` 将世界坐标转换为格坐标后丢失格内偏移。本轮的格心安全审计不意味着任意格内位置直线安全，已向协调会话交接（`msg_3a04cd6a69b0`），未越界修改 `shared/map.ts`。
- 未改变既有可见性取舍或生成地形；已有世界坐标寻路测试纳入本轮定向验证。
