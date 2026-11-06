# 20 界面展示与布局：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-20-20261106`
- 起始提交：`9971457a9f25298c3ab7e97b8fb4ab640f5e4f08`
- 范围：任务20所有权内的场景和UI及独立测试；协调会话另授权凭据修复涉及 `Connection.ts` 与 `connection.test.ts`。本地验证与提交，无远端、生产、部署操作。
- 依赖：父会话已将主项目 `node_modules` 软链到此工作区，无依赖升级。

## 第1轮：凭据存储异常不再中断场景入场

执行子任务：`round1_credentials`。类型：产品缺陷修复。

审计依据：`GameScene.create()` 在 `conn.open()` 前直接执行 `localStorage.getItem('sg_token')`；`onWelcome` 在绑定引导、清除旧输入和插值/时钟前直接执行 `setItem`。浏览器禁止访问存储、调用抛错或写入配额耗尽时都会中断后续实际编排。`Connection.credential()` 已有容错，但覆盖不了这两条场景入口。

先新增 `tests/gameSceneCredentials.test.ts`，轻量替换绘图、DOM覆盖层和输入设备，调用真实 `GameScene.create()` 并触发实际注册的 `onWelcome`。无源码字符串断言、无测试专用生产API，未修改测试共享基建。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/gameSceneCredentials.test.ts
Test Files  1 failed (1)
Tests       4 failed | 1 passed (5)
```

四条预期失败分别为 getItem 抛 `storage denied`、setItem 抛 `quota exceeded`、localStorage getter 入场抛 `access denied`、入场后getter权限撤回导致 welcome 抛 `access denied`。健康存储读写用例保持通过。第一版3用例也真实跑出2失败/1通过，随后补足getter权限变化场景至5用例。

最小修复：仅对 GameScene 两处浏览器存储访问添加独立 `try/catch`；读失败沿用无本地凭据入场，写失败继续绑定引导及重建连接状态。未改认证协议、引导规则、玩法数据和视觉布局。

绿阶段及本轮复核：

```text
npx vitest run --maxWorkers=1 tests/gameSceneCredentials.test.ts tests/connection.test.ts
Test Files  2 passed (2)
Tests       45 passed (45)

npm run typecheck
> tsc --noEmit
exit 0

git diff --check
exit 0
```

新增5个场景用例，复核40个现有Connection用例。初次类型检查发现新增welcome fixture缺少mapId/tickRate，补齐协议字段后再次跑测试和类型检查均通过。

变更文件：`client/scenes/GameScene.ts`、`tests/gameSceneCredentials.test.ts`、本日志。

阶段发现：本机存储不可写且初始没有token时，`Connection` 没保留welcome凭据，后续重连可能创建新角色。父会话上报后得到扩展授权，已在下述补充修复中解决。存储不可读时无法恢复本机原有角色，不承诺跨刷新保留身份；未改变视觉布局。

### 第1轮补充：经协调会话授权保留内存凭据

上述Connection风险交接后，协调会话明确授权本轮扩展 `client/net/Connection.ts` 与 `tests/connection.test.ts`（任务05已完成且无其他编辑），因此本轮已将该风险落地修复，不再作为未修复项交付。

复现依据：welcome通过验证后只通知场景写本地存储，`Connection.join.token` 未接收新token；首次无token且本机存储不可用时，下次join仍无token，不能恢复原角色。存储可读但写失败仍留旧值时，原先的存储优先级也会遮住刚确认的新凭据。

补充红阶段（Connection改动前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/connection.test.ts
Test Files  1 failed (1)
Tests       5 failed | 41 passed (46)
```

新增6个回归：缺存储/getItem抛错/getter抛错三种首次无token入场重连、存储仍是旧值时重连用有效welcome token、显式open新角色不继承旧会话、旧代次welcome不能覆盖新角色凭据。五条真实失败分别收到undefined而非tok-1/tok-2，或收到stale-token而非tok-1；显式open用例原本通过，用于约束修复不引入跨会话身份泄漏。

最小修复：新增私有 `sessionToken`，只在合法welcome验证后更新；同一会话重连优先该凭据；每次显式 `open()` 清空。首次open仍沿用既有本地存储读取规则与JoinArgs fallback，不改JoinArgs对象，不新增接口和依赖，不改变其他连接状态机行为。

补充绿阶段（真实执行）：

```text
npx vitest run --maxWorkers=1 tests/gameSceneCredentials.test.ts tests/connection.test.ts
Test Files  2 passed (2)
Tests       51 passed (51)

npm run typecheck
> tsc --noEmit
exit 0

git diff --check
exit 0
```

本轮合计新增11个回归（场景5个、连接6个），变更：`client/scenes/GameScene.ts`、`client/net/Connection.ts`、`tests/gameSceneCredentials.test.ts`、`tests/connection.test.ts`、本日志。仍存在浏览器本机存储拒绝时无法跨刷新保存角色凭据的自然边界；同次页面会话内重连身份已覆盖。无视觉改动、无重型依赖，未提交，交父会话审查和本地提交。

## 第2轮：输入法候选按键不再提前发送或清空聊天

执行子任务：`round2_chat_ime`。类型：产品缺陷修复。

审计依据：`GameScene.create()` 构造 `ChatBox` 并把发送回调接到 `Connection.send({ t: 'chat', text })`；`ChatBox` 的原生输入框 keydown 仅检查 `e.key`，因此输入法用 Enter 确认或 Escape 取消候选时也会立即发送/关闭聊天、清空内容并解除 `keys.uiActive`。`Keys.guard()` 对输入框让路，不能替 ChatBox 区分组合输入。

父会话在本地真实浏览器先复现旧行为：构造实际 ChatBox、打开、写入“输入法候选”、派发 `KeyboardEvent('keydown', { key: 'Enter', isComposing: true })`，返回 `sent: ['输入法候选'], open: false, value: '', uiActive: false`。此结果是浏览器合成事件验证，不等于操作系统中文输入法实机验证。

新增独立 `tests/chatBox.test.ts`，使用 Node 原生 `EventTarget` / `Event` 派发事件，仅以轻量 fake 输入框提供 hidden/value/focus/blur，搭配实际 `Keys`。覆盖 isComposing 与 keyCode 229 两种信号各自的 Enter/Escape，随后独立 Enter 正常发送；并约束普通 Enter trim、空白不发送、非组合 Escape、普通文字保留状态。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/chatBox.test.ts
Test Files  1 failed (1)
Tests       4 failed | 4 passed (8)
```

两条 Enter 回归实际得到 `['输入法候选']` 而非空发送列表；两条 Escape 回归实际得到 `isOpen=false`。其余普通行为四条通过，无测试环境错误。

最小修复：keydown 在停止事件传播后，检测 `e.isComposing || e.keyCode === 229` 并返回，让候选按键保持输入内容、焦点和游戏按键屏蔽；非组合按键保留原有处理。只加一条判断及说明，不增加公共接口、依赖和领域规则，不改CSS或布局，不处理生命周期（留第3轮）。

绿阶段及复核（真实执行）：

```text
npx vitest run --maxWorkers=1 tests/chatBox.test.ts tests/keys.test.ts tests/gameSceneCredentials.test.ts tests/connection.test.ts
Test Files  4 passed (4)
Tests       69 passed (69)

npm run typecheck
> tsc --noEmit
exit 0

git diff --check
exit 0
```

新增8个用例。变更：`client/ui/ChatBox.ts`、`tests/chatBox.test.ts`、本日志。独立审阅第1轮：sessionToken 只在合法 welcome 验证后更新，显式 open 清除，socket 代次守卫在消息入口生效；未发现本轮需要改动的凭据问题。未执行操作系统输入法实机测试；无视觉布局改变。未提交，交父会话审查、本地浏览器复核和提交。

父会话浏览器复核（本 worktree 的 Vite 随机端口，Ego space 10）：实际 ChatBox 在组合 Enter 后返回 `sent: [], open: true, value: '输入法候选', focused: true, uiActive: true`；随后非组合 Enter 返回 `sent: ['输入法候选'], open: false, value: '', uiActive: false`，与旧行为对照通过。第1轮额外使用真实 Phaser 场景、抛错的 localStorage getter 与本页内替身 socket，仍发出 join 并在 welcome 后进入 `first`、设置 playerId 与 needsResync；未访问游戏服务。第1轮父会话已提交 `160d3e33c9177fd7279902afbe0646863b87c7d6`。

## 第3轮：场景退出后回收持久 DOM 控件监听

执行子任务：`round3_ui_lifecycle`。类型：产品缺陷修复。

审计依据：`Menu` 在页面持久存在的 `#menu`、`#menu-body`、`#taskbar` 和按钮上安装匿名事件监听，`ChatBox` 在 `#chat-input` 上安装 keydown；两者原本没有销毁入口。`GameScene` 的 shutdown 只清理输入设备、连接以及 QuestBar/ConnMask，新场景复用同一页面节点时旧实例仍会收到操作。菜单可能重复使用物品或任务栏动作，旧任务栏 toggle 还会抵消新实例的一次打开；聊天的旧监听先发送并清空输入，导致新实例收不到文本。

父会话在本地真实 DOM 先复现：在相同节点重建 Menu 后，`data-act=use` 与 `data-slot=0` 各触发 old/current 两次回调；相同输入框重建 ChatBox 后，Enter 只送达 old 回调。均为本地合成点击/键盘事件，无真实网络。

新增独立 `tests/menuLifecycle.test.ts`（7例），扩展 ChatBox（2例）及实际 GameScene shutdown 注册回调的集成断言（1例）。轻量 fake DOM 使用 Node 原生 EventTarget 和可取消事件，保留节点查询、dataset、closest、输入与焦点状态；不引入 DOM 依赖，不改共享测试基建。红阶段对尚不存在的 destroy 兼容调用，继续派发事件以断言实际残留回调，不以“缺方法 TypeError”代替复现。

红阶段（产品修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/menuLifecycle.test.ts tests/chatBox.test.ts tests/gameSceneCredentials.test.ts
Test Files  3 failed (3)
Tests       9 failed | 14 passed (23)
```

失败包含旧实例仍接收 useItem/任务栏动作/设置变化、一次打开被抵消、旧 keys 被改动、销毁未关闭控件、聊天发送给旧实例、shutdown 未清理两控件。重复销毁安全用例原本通过，用于约束新增销毁逻辑不能关闭已经替换的新实例。最初 red 中 Node 自带 localStorage 打出未配置文件的实验警告；后续给本文件注入无持久化假存储，绿阶段无此警告。

最小修复：Menu 与 ChatBox 各持有一个 AbortController，所有本实例 DOM 监听使用该 signal；`destroy()` 首次调用 abort 后关闭控件、释放输入屏蔽，Menu 还隐藏任务栏。signal 已 aborted 时直接返回，避免重复销毁触碰后来实例共享的节点。GameScene shutdown 调用两者 destroy。领域规则、协议、存储、CSS 和布局数据均不变；未扩展 Scale/window 监听清理。

绿阶段与定向联合复核（真实执行）：

```text
npx vitest run --maxWorkers=1 tests/menuLifecycle.test.ts tests/chatBox.test.ts tests/gameSceneCredentials.test.ts
Test Files  3 passed (3)
Tests       23 passed (23)

npx vitest run --maxWorkers=1 tests/menuLifecycle.test.ts tests/chatBox.test.ts tests/gameSceneCredentials.test.ts tests/connection.test.ts tests/keys.test.ts tests/inputGuard.test.ts
Test Files  6 passed (6)
Tests       88 passed (88)

npm run typecheck
> tsc --noEmit
exit 0

git diff --check
exit 0
```

本轮新增10个回归；三轮累计新增29个（凭据11、输入法8、生命周期10）。本轮变更：`client/ui/Menu.ts`、`client/ui/ChatBox.ts`、`client/scenes/GameScene.ts`、`tests/menuLifecycle.test.ts`、`tests/chatBox.test.ts`、`tests/gameSceneCredentials.test.ts`、本日志。子任务未提交，由父会话复核真实 DOM、运行最终验证后本地提交。

独立审阅第2轮：组合事件在停止传播后直接返回，未 preventDefault，允许输入法正常处理候选；普通 Enter/Escape 仍沿原流程处理，未发现阻断。边界：没有操作系统输入法实机验证；本轮仅清理 Menu/ChatBox 所拥有的 DOM 监听，未声称完成全部 Phaser 场景生命周期清理。

第1轮父会话补充浏览器凭据证据：真实 GameScene、页面内替身 WebSocket、抛错的 localStorage getter 下，首次 join 无 token；welcome 确认 `ui-session-token` 后派发 close1006，第二 socket open 时的重连 join 携带相同 token，phase 为 welcome。全程未访问真实游戏服务。

## 父会话最终审查与验证

三个子任务按第1轮→第2轮→第3轮串行执行，全部完成产品缺陷修复；没有第4个子任务，没有以审计轮充当产品修复。父会话逐轮检查 diff、复跑定向测试并负责本地提交，子任务均未提交。

| 轮次 | 子任务 | 真实红阶段 | 绿阶段 | 本地提交 |
| --- | --- | --- | --- | --- |
| 1 | `round1_credentials` | 场景4失败/1通过；连接扩展5失败/41通过 | 2文件51通过 | `160d3e33c9177fd7279902afbe0646863b87c7d6` |
| 2 | `round2_chat_ime` | 4失败/4通过 | 子任务4文件69通过；父会话聊天/输入防护3文件27通过 | `a8a01dffd32a0eed5b088c8fccc3f815f0529536` |
| 3 | `round3_ui_lifecycle` | 9失败/14通过 | 子任务6文件88通过；父会话生命周期/凭据4文件69通过 | 本日志随 `fix(ui): 场景退出时移除旧菜单与聊天监听` 提交，SHA见交付消息 |

第三轮真实浏览器绿阶段与旧行为对照：任务栏动作和 useItem 均只触发 current 实例一次，ChatBox 消息仅交给 current；旧实例重复 destroy 后新菜单及任务栏仍可见。销毁新实例后 menu/taskbar/chat 均 hidden，两个 Keys.uiActive 均为 false。浏览器仅访问 `http://127.0.0.1:54659/` 的当前 worktree Vite；Ego space 10 与该临时服务均已关闭，无真实游戏服务、远端、生产或部署访问。未改变视觉布局。

最终父会话实际执行：

```text
npx vitest run --maxWorkers=1 tests/gameSceneCredentials.test.ts tests/connection.test.ts tests/chatBox.test.ts tests/menuLifecycle.test.ts tests/keys.test.ts tests/inputGuard.test.ts tests/connMask.test.ts tests/hudLayout.test.ts tests/safeArea.test.ts tests/worldMap.test.ts tests/zoneBanner.test.ts
Test Files  11 passed (11)
Tests       159 passed (159)

npm run typecheck
> tsc --noEmit
exit 0

npm run build
100 modules transformed
built in 531ms
exit 0

git diff --check
exit 0
```

构建有单 chunk 大于500kB的体积提示，无构建错误；本任务没有新增依赖或调整打包策略。全量测试按任务要求交协调会话集中执行。

累计变更9文件：`client/net/Connection.ts`、`client/scenes/GameScene.ts`、`client/ui/ChatBox.ts`、`client/ui/Menu.ts`、`tests/connection.test.ts`、`tests/gameSceneCredentials.test.ts`、`tests/chatBox.test.ts`、`tests/menuLifecycle.test.ts`、`docs/iterations/2026-11-06/subtask-20.md`。不改官方数值、地形、数据库schema、协议资源ID或现有明确玩法取舍。

遗留边界：禁用存储时跨页面刷新仍无法持久保留角色；浏览器验证使用合成键盘/点击事件及替身 socket，未做操作系统输入法实机或真实网络 e2e；Menu/ChatBox 以外的 Phaser Scale/window 监听生命周期未纳入本轮。
