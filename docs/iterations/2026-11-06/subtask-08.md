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

- 执行子任务：`round1_keyboard_focus`；类型：产品缺陷修复；子任务不提交，负责人已独立审查后本地提交。
- 审计依据：`GameScene.update()` 消费 `KEY.chat` 后调用 `ChatBox.open()`，其中 `input.focus()` 会使 Enter 的 `keydown` 与 `keyup` 落在不同目标；`Keys.onUp` 原先在 editable 守卫返回 false 后提前退出，没有删除 `held`。窗口失焦时 rAF 可能暂停，而 `onBlur` 原先只清 `held`，未消费的 `pressed` 会留到返回时被当作新操作消费。
- 回归场景：游戏收到 Enter 的按下并消费 → 输入框收到释放 → 游戏再次按 Enter，必须重新产生边沿；分别覆盖 INPUT、TEXTAREA、contenteditable。另覆盖失焦丢弃未消费的用药输入、失焦后同键可重新按下；共新增 5 个测试实例。
- 红阶段命令：`npx vitest run --maxWorkers=1 tests/keys.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 4 failed | 11 passed (15)`。INPUT/TEXTAREA/contenteditable 三例均为再次按 Enter 时 `expected false to be true`；失焦丢弃一例为 `expected true to be false`，均为预期的行为断言失败，无加载或类型错误。运行输出时间 18:12:22，Duration 1.60s。
- 最小修复：`onUp` 保留浏览器事件守卫，但无论焦点目标为何都释放已记录的键；`onBlur` 同时清除 `held` 与 `pressed`。未修改 attach/detach、键位、UI_ALLOWED 或浏览器默认事件策略。
- 绿阶段命令：`npx vitest run --maxWorkers=1 tests/keys.test.ts`，退出码 0，`Test Files 1 passed (1)`、`Tests 15 passed (15)`，运行输出时间 18:13:01，Duration 2.04s。
- 补充检查：`git diff --check` 退出码 0；差异仅含 `client/input/Keys.ts` 与 `tests/keys.test.ts`（以及本日志）。未改动签名、共享测试基建、官方数值或其他任务文件。
- 验证边界：测试在 node 环境用现有事件目标替身驱动真实 Keys 监听器，验证状态和事件守卫；未运行浏览器/Phaser 端到端验证。窗口恢复后的系统自动 repeat 事件策略未在本轮扩展，生命周期隔离交第 3 轮审计。
- 负责人审查：核对 GameScene → ChatBox 获焦调用链及 Keys 差异，保持 editable 放行与捕获监听策略；独立复跑同一定向命令，退出码 0、15/15 通过（18:14:16，864ms），`git diff --check` 退出码 0。本轮提交主题：`fix(键盘): 防止焦点切换卡键和失焦补发操作`。

## 第 2 轮：过滤未绑定的鼠标按钮

- 执行子任务：`round2_mouse_buttons`；类型：产品缺陷修复；基于第 1 轮提交 `3d51a690f83cad1a4973e7b49b6776dbf6aaedc7` 串行执行，子任务未提交。
- 审计依据：`Mouse.onDown` 原先将 `p.button === 2` 之外的所有鼠标输入归为 `left`；`GameScene.handleMouse()` 在瞄准状态收到 `left` 就提交 `cast`，所以中键与侧键会误确认施法。本地 Phaser `Pointer.down()` 直接赋值 `this.button = event.button`，`MouseManager.onMouseDown()` 会将有效 mouse down 送至输入管理器；因此应在输入适配层按本次事件的按钮过滤，不在 GameScene 新增游戏语义规则，也不修改页面 `mousedown` 守卫。
- 回归场景：按钮 1（中键）、3/4（侧键）均不得入队；同时覆盖左右键按顺序输出、世界坐标反投影、图外落点钳回地图、消费后清空，以及触摸仍交 Touch 处理。新增 5 个测试实例，测试用 node EventEmitter 调用 attach 注册的真实 Mouse 监听器，Phaser 仅作类型导入。
- 红阶段命令：`npx vitest run --maxWorkers=1 tests/mouse.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 3 failed | 4 passed (7)`。三个拒绝按钮用例预期 `[]`，实际均收到 `[{ button: 'left', wx: 1200, wy: 800 }]`，为预期行为断言失败；原有钳图及新增正常输入场景通过。运行输出时间 18:15:38，Duration 623ms。
- 最小修复：在 `Mouse.onDown` 原有触摸排除之后，仅放行 `button === 0` 或 `button === 2`；其余按钮直接返回。未改变左右键分类、投影/钳图、队列与消费方式，未修改 attach/detach 生命周期或公共签名。
- 绿阶段命令：`npx vitest run --maxWorkers=1 tests/mouse.test.ts`，退出码 0，`Test Files 1 passed (1)`、`Tests 7 passed (7)`，运行输出时间 18:15:49，Duration 1.20s；随后 `git diff --check` 退出码 0。
- 修改文件：`client/input/Mouse.ts`、`tests/mouse.test.ts`、本日志；未修改其他任务、共享测试基建、官方数值或依赖。
- 验证边界：未启动浏览器或 Phaser 场景，测试验证输入适配层的真实监听器与可消费输出；操作系统按钮映射及浏览器扩展抢占输入的行为未作端到端验证，重复注册与卸载隔离交第 3 轮审计。
- 负责人审查：核对本地 Phaser 按钮赋值、GameScene 瞄准分流及两行过滤差异；独立运行 `npx vitest run --maxWorkers=1 tests/mouse.test.ts tests/keys.test.ts tests/inputGuard.test.ts`，退出码 0、3 文件 31/31 通过（18:16:41，956ms），`git diff --check` 退出码 0。本轮提交主题：`fix(鼠标): 避免中键和侧键误确认施法`。

## 第 3 轮：绑定与卸载时隔离监听器和旧输入

- 执行子任务：`round3_input_lifecycle`；类型：产品缺陷修复；基于第 2 轮提交 `4dffbc7a0c4ba379c3a0e1a22f6fcb03cb926b58` 串行执行，子任务未提交，未派出额外任务。
- 审计依据：`GameScene.create()` 绑定 Keys/Mouse，SHUTDOWN 回调再卸载，输入对象为场景实例字段，输入状态不能越过卸载/重绑边界。Keys 原先直接覆盖 target，旧 target 的 keydown/keyup/blur 监听器全部遗留；detach 只摘监听，不清 held/pressed。Mouse 原先每次 attach 都调用 `scene.input.on`，而本地 Phaser InputPlugin 继承 eventemitter3，会重复注册同一监听器；也未记住原场景，切换场景后旧源仍能入队，detach 未清 presses。
- 场景回归：新增 `tests/inputLifecycle.test.ts`，用真实 Node EventTarget 驱动 Keys（带 code 的可取消 Event），用 Node EventEmitter 模拟 Phaser 事件源并调用真实 Mouse 监听器，不导入 Phaser runtime。13 个实例覆盖同目标幂等且保留有效待消费输入、换目标丢弃旧队列/按住状态、旧目标不再拦截、旧 keyup/blur 不污染新状态、重复卸载、卸载重绑、鼠标重复入队、切换场景及旧场景延迟卸载。
- 红阶段命令：`npx vitest run --maxWorkers=1 tests/inputLifecycle.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 11 failed | 2 passed (13)`（18:18:48，599ms）。Keys 的失败分别是旧边沿仍为 true、旧事件 defaultPrevented 仍为 true、跨绑定同键无新边沿、旧 keyup/blur 改写新状态、detach 后旧状态仍可见；Mouse 重复绑定实际产生 3 个点击而预期 2 个，切换场景实际为旧/新共 3 个而预期仅新场景 1 个，卸载后仍保留点击。全部为预期行为断言失败，无加载/类型错误；同目标 Keys 幂等、旧 scene 延迟 detach 两个已正确场景保持通过，没有伪造失败。
- 最小修复：Keys 同 target attach 直接返回，换 target 先 detach；detach 复用第 1 轮失焦清理，同时清 held/pressed 并摘旧监听。Mouse 记住当前 scene，同 scene attach 返回，换 scene 先卸载旧绑定；只允许当前 scene detach 并清队列，旧 scene 的延迟卸载保持无操作。公共签名、uiActive、按钮过滤、浏览器守卫及游戏语义均保持不变。
- 绿阶段命令：`npx vitest run --maxWorkers=1 tests/inputLifecycle.test.ts`，退出码 0，`Test Files 1 passed (1)`、`Tests 13 passed (13)`（18:19:09，551ms）。
- 前轮复核：审阅前两次提交的 Keys/Mouse 与测试差异，焦点释放仍执行 editable 浏览器守卫且释放 held，blur 清队列，Mouse 按钮过滤仍在投影前。运行 `npx vitest run --maxWorkers=1 tests/keys.test.ts tests/mouse.test.ts tests/inputGuard.test.ts tests/inputLifecycle.test.ts`，退出码 0，`Test Files 4 passed (4)`、`Tests 44 passed (44)`（18:19:36，3.59s），`git diff --check` 退出码 0；页面 guard 未修改，其既有 9 个测试继续通过。
- 修改文件：`client/input/Keys.ts`、`client/input/Mouse.ts`、`tests/inputLifecycle.test.ts`、本日志。未改共享基建、其他任务文件、依赖、官方数值、地形、schema 或既有方法签名；新增测试辅助函数参数均不超过 3 个。
- 验证边界与风险：本轮验证适配层真实处理器的生命周期行为，未运行浏览器/Phaser 端到端场景；未扩展 UI 门禁或系统自动 repeat 策略，没有已知失败用例。负责人仍需独立审查、定向复跑、typecheck 与提交。
- 负责人审查：逐项核对三轮累计差异及新增生命周期测试，确认同目标绑定保留队列、切换/卸载清空旧输入、旧 scene 卸载保持无操作；保留原公共签名和第 1、2 轮修复。本轮提交主题：`fix(输入): 隔离重绑监听器并丢弃卸载前输入`。

## 最终交付验证

- 三个子任务按顺序执行完成：`round1_keyboard_focus` → `round2_mouse_buttons` → `round3_input_lifecycle`，均提供真实产品修复与红绿回归，没有第四个子任务。
- 负责人独立命令：`npx vitest run --maxWorkers=1 tests/keys.test.ts tests/mouse.test.ts tests/inputGuard.test.ts tests/inputLifecycle.test.ts`，退出码 0；`Test Files 4 passed (4)`、`Tests 44 passed (44)`（18:21:48，46.79s）。各文件用例数：Keys 15、Mouse 7、Guard 9、Lifecycle 13；共新增 23 个测试实例。
- 负责人独立命令：`npm run typecheck`，输出 `tsc --noEmit`，退出码 0，无类型错误。
- 差异检查：`git diff --check`、`git diff 9971457 --check` 均退出码 0；提交前另检查暂存区以覆盖新增生命周期测试。
- 实际变更文件：`client/input/Keys.ts`、`client/input/Mouse.ts`、`tests/keys.test.ts`、`tests/mouse.test.ts`、`tests/inputLifecycle.test.ts`、本日志。`guard.ts` 和 `inputGuard.test.ts` 未修改，既有 9 个守卫用例全部通过；未修改共享类型/基建及其他任务文件。
- 本地提交：第 1 轮 `3d51a690f83cad1a4973e7b49b6776dbf6aaedc7`；第 2 轮 `4dffbc7a0c4ba379c3a0e1a22f6fcb03cb926b58`；第 3 轮随本日志提交，最终 SHA 见完成回报。
- 遗留验证边界：未做浏览器/Phaser 端到端验证、浏览器扩展/系统按钮映射验证，系统自动 repeat 与 UI 门禁策略未扩展；本任务没有已知失败测试。全量测试由协调会话集中执行，本会话未跑全量。
