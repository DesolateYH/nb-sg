# 15 寻路和视野：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-15-20261106`。
- 文件边界：`shared/pathfind.ts`、`shared/aoi.ts`、`tests/aoi.test.ts`、本任务专用寻路新测试，以及本日志；第3轮经协调会话授权扩展至 `shared/map.ts` 的运行时寻路辅助算法，禁止修改生成地形字面量。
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

## 第2轮：A* 可达性、最短代价与确定性

**结论：审计/测试强化，未修复产品代码。**

### 审计依据与前轮复核

- 已复读本工作区 `CLAUDE.md` 和迭代计划；对照 `docs/superpowers/specs/2026-08-20-topdown-moba-pivot-design.md` §4.3，确认八邻域的正交/对角代价为 10/14、禁止斜穿墙角、同 f 按 cell 下标打破平手。
- `shared/map.ts` 的 `pathTo` 在视线不通时调用 `aStar`，返回的格路径随后交给 string-pulling；因此“能否找到合法路线”和“是否为既定代价下的最短路线”均直接影响现有点击移动。
- 现有 A* 使用一致的整数八向距离启发式、重复入堆与 closed 去重；静态审查没有发现可确认的低风险缺陷。没有凭推测改堆或改变选路次序。
- 已审查第1轮几何判据：它独立检查格心线段与阻挡格内部的相交关系，排除了仅贴边/贴角接触；边角禁止斜穿另有明确用例覆盖。本轮保留该审计的格心范围，不将其扩张成世界坐标寻路安全保证。

### 实际变更

- 在 `tests/pathfind.iteration15.test.ts` 增加 4 项测试，专用文件累计 12 项。
- 以独立 Floyd-Warshall 全点对最短路作为代价 oracle：只根据规格构建合法相邻边，不复用产品的堆、启发式、邻居顺序或 `walkable`。
- 穷举 3×3 全部 512 种障碍布局及 9216 对合法不同起终点，逐项核验可达/不可达、最短代价、终点、逐格相邻、整数边界与对角侧格，并复算确认输出确定且网格未被修改。
- 另覆盖单行/单列首尾双向路径，以及上下绕墙同代价时按 cell 下标选择上方路径的具体契约。
- 未改产品代码、官方数值、生成地形或共享类型；新增辅助函数均不超过三个参数。

### 真实验证

- 红测：无。新增场景首次运行即通过，未确认产品缺陷，未制造失败。
- 命令：`npx vitest run --maxWorkers=1 tests/pathfind.iteration15.test.ts tests/sim.pathfind.test.ts tests/map.test.ts`。
- 退出码：0。
- 首跑输出：`Test Files 3 passed (3)`；`Tests 55 passed (55)`；`Duration 10.80s (transform 2.69s, setup 0ms, import 3.36s, tests 2.85s, environment 0ms)`。
- 显式收紧 oracle 数组元素类型后以同命令复跑：3 文件、55 测试通过，`Duration 3.01s (transform 85ms, setup 0ms, import 314ms, tests 1.15s, environment 0ms)`。
- `git diff --check` 通过。
- 负责人复核：已审查独立全点对最短路与路径合法性断言，同一命令复跑 3 文件、55 测试通过，耗时 4.63s；`git diff --check` 通过。
- 本地提交：`test(寻路): 用独立最短路核验全部小图布局`（提交 SHA 在最终交付中汇总）。

### 验证边界

- 穷举覆盖小网格的全部障碍分布，不是任意地图尺寸的形式化证明或性能基准；没有加入依赖墙钟耗时的脆弱断言。
- 第1轮交接的世界坐标格内偏移问题属于 `shared/map.ts` 调用层，本轮未修改；负责人已收到协调会话对第3轮修复该运行时算法的授权，由第3轮承接。

## 第3轮：修复真实世界坐标直线的穿墙路径

**结论：已复现并修复产品缺陷，真实红绿验证。**

### 调用审计、授权与设计

- `pathTo` 和 `stringPull` 先前只把 `cellOf` 结果交给格心 `lineOfSight`；精确点击落点和正在移动的角色存在格内偏移，故即使格心线安全，实际世界线段仍可能穿过其他阻挡格。
- `shared/sim.ts` 的点击移动和追击、`client/net/Reconciler.ts` 的和解重建均调用共享 `pathTo`。本轮不改这些调用方，也不改 A* 的代价、启发式、邻居顺序、平手规则或签名。
- 负责人先向协调会话交接真实地图缺陷（`msg_3a04cd6a69b0`）；协调会话扩展运行时算法所有权，并明确同意真实浮点端点的确定性边界比较（`msg_fd99fb35f2e7`）。世界几何与纯整数 A* 属于不同层面；保留真实位置及精确落点，不强制量化，生产算法不得固定步长采样。

### 实际变更

- `shared/map.ts` 新增三参数私有 `worldLineOfSight`：保留原整数格心 Bresenham 作为保守预检，再从实际端点逐格越过横/竖边；以交叉相乘确定越边顺序，轴向和零长度没有除零，格坐标始终单调走向终点，不使用采样步长或 epsilon。
- 同时越过横竖边时检查两个正交侧格，继续禁止斜穿墙角；直连短路和 string-pulling 都调用该检查，平滑 anchor 保留真实世界坐标。
- A* 候选路径保留起点、终点格心，并在末尾追加精确落点，供平滑只删去安全中点；不再用精确落点直接覆盖终点格心。更新注释，删除不再适用于新判定的旧直连覆盖率。
- 新建 `tests/pathfind.world.iteration15.test.ts`，增加 18 项测试；独立线段/开矩形相交 oracle 校验每段，不使用生产遍历来验证自身，也不以采样冒充安全证明。
- 真实地图回归覆盖：给定直连例 `(1345,159) -> (1409,191)`；小数起点到首个平滑点穿 `(46,76)` 的首段例；从 `(2400,2400)` 到精确末点 `(1212,50)` 的末段例。另覆盖格心预检通过而真实线恰越过被阻挡侧格的角点、横竖轴、正负向、零长度、同格小数、边角起止、最外行列、同输入重复一致性。
- 未改 `shared/pathfind.ts`、生成地图障碍/刷怪字面量、共享类型或其他任务文件；新增/改签名 helper 均不超过三个参数。

### 真实红绿结果

统一命令：

```sh
npx vitest run --maxWorkers=1 tests/pathfind.world.iteration15.test.ts tests/pathfind.iteration15.test.ts tests/sim.pathfind.test.ts tests/reconciler.test.ts tests/map.test.ts
```

- 首个真实回归、产品未修改：退出 1，`Test Files 1 failed | 4 passed (5)`，`Tests 1 failed | 75 passed (76)`，耗时 12.34s。关键失败：`{"x":1345,"y":159} -> {"x":1409,"y":191} 穿过 (42,5): expected true to be false`。
- 扩展到 16 项世界坐标回归后，旧产品再次运行：退出 1，`Test Files 1 failed | 4 passed (5)`，`Tests 3 failed | 88 passed (91)`，耗时 68.49s。三个失败分别对应直连、string-pulling 首段和末点替换；末段 oracle 精确检测到阻挡格 `(36,16)`。
- 最小修复后：退出 0，`Test Files 5 passed (5)`，`Tests 91 passed (91)`，耗时 21.82s。
- 补充真实格角分支与保留既有阻挡起点特例后最终复跑：退出 0，`Test Files 5 passed (5)`，`Tests 93 passed (93)`，耗时 4.95s。
- `git diff --check` 通过；负责人复核与提交记录见下方。

### 边界与遗留风险

- 第1轮交接的正常可行走端点穿墙缺陷在本轮修复；实际地图例与独立几何 oracle 均已跑绿。
- 保留既有明确特例：起点已在阻挡格内时仍返回目标，由 `settle` 推出；新测试显式锁定此行为，本轮不将安全保证扩张到该纠错路径。
- 保留格心 Bresenham 的保守预检，因此部分真实可直连的线仍可能绕路；本轮没有扩大可见性取舍。校验按穿越格数执行，未作性能基准或承诺吞吐提升。
- 小网格与实际地图回归不是所有世界坐标组合的形式化证明；本任务只运行定向测试，全量测试由协调会话集中执行。

## 负责人最终复核与交付

- 三个子任务显式串行执行：`/root/round1` 完成后审查、复跑并提交，再启动 `/root/round2`；第2轮提交后启动 `/root/round3`。子任务均未自行提交，未启动第四个子任务。
- 第1轮：8 项测试，审计/测试强化，未修复产品代码；提交 `9f5ea5151712f13e3a32e26e79cfd7d55ab0b920`。
- 第2轮：4 项测试，审计/测试强化，未修复产品代码；提交 `89d4cc296eb464b40cd0777d55f0ecc861d09580`。
- 第3轮：18 项测试，修复真实世界坐标寻路穿墙；提交主题 `fix(寻路): 按真实端点校验路径以避免格内偏移穿墙`，最终 SHA 随完成通知交付，可用 `git log -3 --oneline` 回查。
- 共新增 30 项测试；总变更仅为 `shared/map.ts`、`tests/pathfind.iteration15.test.ts`、`tests/pathfind.world.iteration15.test.ts` 和本日志。
- 代码审查确认：生成地形字面量和 A* 产品代码无改动；真实端点遍历每次至少推进一轴且朝终点格单调推进；首尾格心保证平滑候选链中始终存在合法衔接，保留明确的阻挡起点纠错特例；辅助函数均不超过三个参数。

最终定向命令：

```sh
npx vitest run --maxWorkers=1 tests/pathfind.world.iteration15.test.ts tests/pathfind.iteration15.test.ts tests/sim.pathfind.test.ts tests/reconciler.test.ts tests/map.test.ts tests/aoi.test.ts tests/sim.move.test.ts
```

- 负责人实跑退出 0：`Test Files 7 passed (7)`；`Tests 119 passed (119)`；`Duration 4.79s (transform 476ms, setup 0ms, import 1.04s, tests 1.41s, environment 0ms)`。
- `npm run typecheck`：退出 0，实际运行 `tsc --noEmit`，无类型错误。
- `git diff --check`：退出 0；提交前另检查暂存差异空白错误。
- 依照任务约束未跑全量、未访问远端/生产/部署；全量验证交由协调会话。保留的风险限于上节所述纠错特例、保守绕路和未做性能基准。
