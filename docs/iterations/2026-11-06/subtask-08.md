# 08 桌面输入：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-08-20261106`
- 初始分支：`DesolateYH/iterate-08-20261106`；初始 HEAD：`9971457`。
- 初始 `git status --porcelain=v1` 为空；未修改既有未跟踪文件。
- 依赖：将 `/Users/ws.qiu/orca/projects/nb-sg/node_modules` 软链到本 worktree，未安装或升级依赖。
- 文件所有权：`client/input/Keys.ts`、`Mouse.ts`、`guard.ts` 及对应测试、专用新测试与本日志。
- 按第 1 轮 → 第 2 轮 → 第 3 轮显式派出三个子任务，共享本 worktree；子任务不提交，负责人审查、验证后逐轮本地提交。
- 不访问远端、生产或部署，不修改官方数值、地形、schema、共享基建或其他任务文件。

## 执行计划

1. 键盘焦点边界：审计输入框收取 keyup 和窗口失焦后的输入残留，复现后最小修复。
2. 鼠标按钮分类：审计中键及额外按钮是否被误当作左键游戏输入，复现后最小修复。
3. 监听器生命周期：审计重复 attach/detach、切换目标及旧输入是否越过生命周期边界，复现后最小修复，并复核前两轮。

每轮记录真实审计依据、红绿命令及输出摘要；没有安全产品修复时明确记录为审计/测试强化。最终仅运行本任务定向测试、`npm run typecheck`、`git diff --check`，全量由协调会话负责。

## 第 1 轮：键盘焦点切换后恢复输入

- 执行子任务：`round1_keyboard_focus`；类型：产品缺陷修复；未提交，由负责人统一审查和提交。
- 审计依据：`GameScene.update()` 消费 `KEY.chat` 后调用 `ChatBox.open()`，其中 `input.focus()` 会使 Enter 的 `keydown` 与 `keyup` 落在不同目标；`Keys.onUp` 原先在 editable 守卫返回 false 后提前退出，没有删除 `held`。窗口失焦时 rAF 可能暂停，而 `onBlur` 原先只清 `held`，未消费的 `pressed` 会留到返回时被当作新操作消费。
- 回归场景：游戏收到 Enter 的按下并消费 → 输入框收到释放 → 游戏再次按 Enter，必须重新产生边沿；分别覆盖 INPUT、TEXTAREA、contenteditable。另覆盖失焦丢弃未消费的用药输入、失焦后同键可重新按下；共新增 5 个测试实例。
- 红阶段命令：`npx vitest run --maxWorkers=1 tests/keys.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 4 failed | 11 passed (15)`。INPUT/TEXTAREA/contenteditable 三例均为再次按 Enter 时 `expected false to be true`；失焦丢弃一例为 `expected true to be false`，均为预期的行为断言失败，无加载或类型错误。运行输出时间 18:12:22，Duration 1.60s。
- 最小修复：`onUp` 保留浏览器事件守卫，但无论焦点目标为何都释放已记录的键；`onBlur` 同时清除 `held` 与 `pressed`。未修改 attach/detach、键位、UI_ALLOWED 或浏览器默认事件策略。
- 绿阶段命令：`npx vitest run --maxWorkers=1 tests/keys.test.ts`，退出码 0，`Test Files 1 passed (1)`、`Tests 15 passed (15)`，运行输出时间 18:13:01，Duration 2.04s。
- 补充检查：`git diff --check` 退出码 0；差异仅含 `client/input/Keys.ts` 与 `tests/keys.test.ts`（以及本日志）。未改动签名、共享测试基建、官方数值或其他任务文件。
- 验证边界：测试在 node 环境用现有事件目标替身驱动真实 Keys 监听器，验证状态和事件守卫；未运行浏览器/Phaser 端到端验证。窗口恢复后的系统自动 repeat 事件策略未在本轮扩展，生命周期隔离交第 3 轮审计。
- 负责人审查：核对 GameScene → ChatBox 获焦调用链及 Keys 差异，保持 editable 放行与捕获监听策略；独立复跑同一定向命令，退出码 0、15/15 通过（18:14:16，864ms），`git diff --check` 退出码 0。本轮提交主题：`fix(键盘): 防止焦点切换卡键和失焦补发操作`。
