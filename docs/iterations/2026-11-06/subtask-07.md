# 07 移动预测和解：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-07-20261106`
- 分支：`DesolateYH/iterate-07-20261106`；起点：`9971457`。
- 范围：`client/net/Reconciler.ts`、`tests/reconciler.test.ts` 与本任务专用新测试；本日志记录审计与验证。
- 约束：3 个子任务串行；子任务不提交，负责人复核、验证并逐轮提交；不访问远端、不修改其他模块或既有未跟踪文件。
- 依赖：按任务要求软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未升级依赖。

## 执行计划

1. 待确认输入生命周期：审计预测、确认、重连初始化与真实调用；可复现问题先跑红再修复，无安全问题则强化场景回归。
2. 可变对象隔离：复核初始化、快照与重放的引用边界，执行独立改进或审计。
3. ack 与路径恢复：复核重复 ack、历史淘汰和纠偏后路径，执行独立改进或审计。

每轮在对应章节记录真实命令、输出计数、结果和审查结论。完成后运行全部本任务定向测试、`npm run typecheck` 与 `git diff --check`。

## 第 1 轮：待确认输入生命周期

- 执行子任务：`round1_pending`；结果：**审计/测试强化，未修复产品代码**。
- 调用依据：`GameScene.ts:510-514,567,1150-1159,1204-1223` 在 welcome 后重置 seq/outbox，首帧调用 `init`；离线或等待重建期间不预测；每个固定子步生成一个新 Input，先预测再进入 outbox。`Connection.ts:373-384` 发送失败会走断连路径。`server/loop.ts:31-37` 只有消费输入才推进 ack；无输入的服务器快照可保持 ack 为 -1。`server/net.ts:874-902` 配额、去重与队列截断可能造成确认跳号，不能把 seq 假定成逐次确认，也不能静默截断客户端 pending。
- 审计判断：上述路径的 `init` 已清理 pending/marks，`predict` 在初始化检查后才入队，`reconcile` 按 ack 释放已确认输入；未发现本轮范围内需要安全修复的生命周期缺陷。未修改现有 MAX_MARKS 或新增 pending 上限。
- 新增 3 个回归场景（均使用既有辅助函数、未新增方法签名）：未 init 的预测不留下输入；带旧 pending 重连后 seq 从 0 重启且不串入旧移动命令；420 个子步超过路径记账上限时仍完整保留 pending，ack -1/409/419 分别保留 420/10/0 条，并以冷却计时对照独立权威模拟验证完整重放。
- 红阶段：不适用；候选现状正确，按任务允许的场景审计分支新增测试，未制造失败或声称产品缺陷。
- 实际验证：`npx vitest run --maxWorkers=1 tests/reconciler.test.ts` 首次运行 **1 文件、23 用例通过，exit 0**（18:13:06，3.92s）；按父审查意见加入冷却计时对照后复跑 **1 文件、23 用例通过，exit 0**（18:13:56，3.82s）。`git diff --check` 无输出，exit 0。
- 本轮文件：`tests/reconciler.test.ts`、本日志；产品代码无改动。父会话负责最终审查与本地提交。
- 负责人复核：审阅差异与调用链，要求补充长冷却对照以验证 420 步确实完整重放；独立复跑同一 vitest 命令 **1 文件、23 用例通过，exit 0**（18:15:00，2.26s）。本分支修改前 `npm run typecheck` 已通过（exit 0）。

## 第 2 轮：可变对象隔离

- 执行子任务：`round2_isolation`；结果：**审计/测试强化，未修复产品代码**。
- 调用依据：`GameScene.ts:567,572,602` 将快照交给初始化/和解，之后仍把 `m.self` 留给界面；`GameScene.ts:1210-1213` 先预测同一个 Input，再把它加入发送队列。`shared/sim.ts:137,169-172` 会消费路径数组、递减冷却数组和状态实例；这些写入必须留在本地预测状态内。
- 审计判断：`Reconciler.ts:142-175` 已复制权威快照的状态实例、冷却、背包槽、装备、悬赏、visited、stats、移动目标和路径；重放拿 `clonePlayer(prev)` 作新基准。初始化直接接管临时 PlayerState 与 pending 保存 Input 引用，均符合现有调用方不再写入它们的生命周期；`netToState` 复用的 inventory/visited 也不在模拟写集内。未据此制造外部随意修改入参的伪缺陷，未扩大成全局深拷贝改造。
- 新增 3 个场景回归：递归冻结权威快照，在重放递减冷却并移除到期状态、继续预测后仍保持快照原值；冻结和解前 local，确保重建基准及后续预测不回写旧状态，并检查新路径数组/路径点与旧状态不共享引用（未声称本场景跨过 waypoint）；冻结随后会发送的 Input/Command，验证预测和重放不改写输入，并对照独立权威模拟的锁定目标和技能冷却。冻结仅用于断言读写边界，不改变产品对象生命周期。
- 红阶段：不适用；当前隔离实现已正确，按允许的审计分支加测试，未声称修复产品缺陷或伪造失败。
- 实际验证：`npx vitest run --maxWorkers=1 tests/reconciler.test.ts` **1 文件、26 用例通过，exit 0**（18:17:25，2.12s）；将被冻结的移动命令改为独立 fixture，避免冻结共享 FAR 后复跑 **1 文件、26 用例通过，exit 0**（18:17:57，1.49s）。`git diff --check` 无输出，exit 0。
- 按父审查补充路径数组和路径点引用隔离断言后，同命令复跑 **1 文件、26 用例通过，exit 0**（18:18:35，718ms）；`git diff --check` 无输出，exit 0。
- 本轮文件：`tests/reconciler.test.ts`、本日志；新增测试辅助函数仅 1 个参数，无新增/修改产品方法签名。路径恢复算法未改，交第 3 轮审计；父会话负责最终审查与本地提交。
- 负责人复核：审阅冻结场景及现有拷贝实现，要求明确路径引用断言与跨 waypoint 的覆盖区别；独立复跑同一 vitest 命令 **1 文件、26 用例通过，exit 0**（18:19:01，856ms）。第 1 轮提交：`7898ef5db7cb4bdd8e31fecc31f1e39452dbc681`。

## 第 3 轮：纠偏后更新待确认输入的路径记账

- 执行子任务：`round3_ack_paths`；结果：**修复 1 个产品缺陷，新增 1 个失败回归**。
- 调用依据：`server/net.ts:894-899` 在命令配额耗尽时只抹掉 cmd，仍保留输入子步；`server/loop.ts:281-283` 随 tick 回充配额，后续移动可以正常接受。`GameScene.ts:1208-1213` 先预测输入，再等待服务端确认；`server/loop.ts:31-37` 消费输入后推进 ack。`Reconciler.reconcile` 原先仅移除已确认 marks，重放 pending 时没有更新对应 marks。
- 复现：使用原 `BAJUN_EAST`，客户端先预测窗口首条向东南移动，服务端因配额不足抹掉该命令；后续第 41 步再向正北移动，配额恢复后由两端执行。从东南旧起点向北的路线要绕墙，而从纠偏后的中心村向北是直路。依次处理 ack 20/23/26/29/32/35/38/41/44 的延迟快照，不制造 WS 乱序。前次重放虽然已重新寻路，第 41 步的旧 mark 仍保存绕墙路线；ack 41 再取它时错误地向东行走。
- 真实红：只新增测试、未改产品时运行 `npx vitest run --maxWorkers=1 tests/reconciler.test.ts`，**1 文件失败、26 通过 / 1 失败（共 27），exit 1**（18:22:08，33.06s）。失败在 ack 41：`local.x = 2430.2751503116724`，权威对照 `x = 2400`，差距 **30.275150311672405 px**；断言为 `toBeCloseTo(..., 6)`。
- 最小修复：在和解重放前对现存 marks 建立 seq 索引，每执行一个 pending 子步，深拷贝该步重放后的 path / moveTarget 回对应 mark，供后续 ack 使用。只更新现存记录，不新增或截断 pending，也不改变 400 条路径记录上限。索引与遍历为 O(marks + pending)，未在每个子步线性查找整段 marks；未新增或修改方法签名、协议、领域规则、数值或地形。
- 真实绿：`npx vitest run --maxWorkers=1 tests/reconciler.test.ts`，**1 文件、27 用例通过，exit 0**（18:24:15，41.29s，测试执行 501ms）；前两轮 6 个审计测试及既有连续 200 步零纠偏回归保持通过。`git diff --check` 无输出，exit 0。
- 本轮文件：`client/net/Reconciler.ts`、`tests/reconciler.test.ts`、本日志。第 2 轮提交：`1fbf00a6265e85da2c4f208924213de4c24db48f`；本轮未由子任务提交，交负责人审查、独立验证与本地提交。
- 边界：本轮覆盖命令配额抹除后，后续移动重放与顺序 ack 的路径恢复；没有扩大修改同目标路径复用判据，也没有按重复 ack 丢弃新快照。追击重放沿用统一 targetPos 的既有误差边界；浏览器网络 E2E 未在本轮执行。最终定向组合测试、类型检查与提交由负责人完成。

## 负责人最终审查与验证

- 串行执行的 3 个子任务均已完成：`round1_pending` → `round2_isolation` → `round3_ack_paths`；没有启动第四个子任务。第 1、2 轮各增加 3 个审计测试，第 3 轮增加 1 个先红后绿的产品回归，共新增 7 例（Reconciler 20 → 27）。
- 审查结论：产品修改仅位于和解编排的路径记账步骤，复用既有领域模拟与寻路函数；现存记录数量上限、pending 生命周期与动作返回语义保持不变。seq 索引避免逐子步线性查找；路径与目标仍按值复制。没有新增/修改产品签名、协议、数据库 schema、官方数值、生成地形、共享测试基建或其他任务模块。
- 负责人独立组合验证：`npx vitest run --maxWorkers=1 tests/reconciler.test.ts tests/recall.test.ts`，**2 文件、37 用例通过，exit 0**（18:26:11，2.07s）。实际输出摘要：

  ```text
  Test Files  2 passed (2)
       Tests  37 passed (37)
  ```

- `npm run typecheck`：实际运行 `tsc --noEmit`，无类型诊断，**exit 0**；`git diff --check`：无输出，**exit 0**。
- 最终变更文件：`client/net/Reconciler.ts`、`tests/reconciler.test.ts`、`docs/iterations/2026-11-06/subtask-07.md`。依赖仅为被忽略的本地 node_modules 软链，没有依赖清单或锁文件变更。
- 本地提交：第 1 轮 `7898ef5db7cb4bdd8e31fecc31f1e39452dbc681`；第 2 轮 `1fbf00a6265e85da2c4f208924213de4c24db48f`；第 3 轮修复与本最终记录同次提交，其 SHA 见完成回报或本工作区 `git log -1`。
- 遗留验证边界：本任务未跑全量测试（按任务要求交协调会话集中执行）、未做浏览器网络 E2E，也未访问远端/生产/部署。初始化接管临时状态、pending 保存输入引用及追击共用 targetPos 的既有调用约定保持原样；本次没有承诺处理任意外部变异或改变同目标路径复用规则。
