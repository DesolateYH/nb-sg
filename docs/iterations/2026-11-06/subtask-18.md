# 18 采集与成长活动：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-18-20261106`
- 分支：`DesolateYH/iterate-18-20261106`；开始时 `git status --short` 无输出。
- 依赖：父会话按授权将本 worktree 的 `node_modules` 软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未安装或升级依赖。
- 约束：只在本 worktree 工作；不访问远端、生产或部署，不改官方数值、地形、数据库 schema 或社交处理器；每轮子任务不提交，由父会话审查验证后本地提交。

## 第 1 轮：满包打造允许使用材料腾出的格子

- 子任务：`round1_craft_transaction`，本轮为产品缺陷修复；由父会话显式派出，未再派子任务。
- 审计依据：`server/net.ts` 的 craft 消息分支调用 `handleCraft`；该函数原先先 `addItem(p, r.out, 1)`，然后才扣材料；`server/inventory.ts` 的 `addItem` 按当前格子数量判断容量，而 `consumeItem` 可以移除恰好耗尽的材料格，因此满包但扣料可腾格时被提前拒绝。
- 最小修改：只在 `handleCraft` 编排中克隆背包数组及各槽位对象，在副本上扣材料、放成品，成功后一次替换背包并扣五铢；副本失败不影响原背包及已持有的槽位引用，继续使用现有领域表和背包规则。
- 新增回归：`tests/economyIteration.test.ts` 按真实三个配方分别验证耗尽多格、只耗尽一格、所有材料仍有剩余这三种满包场景，共 9 例；检查成品、材料、货币、无关物品及失败时原背包/槽位对象不变。
- 既有用例修正：`tests/craft.test.ts` 的“背包满时不扣材料也不扣钱”原先恰好用尽所有材料，与本轮目标矛盾；现在每样材料多备一份，让扣料后仍无空位，继续覆盖真实失败路径，保留原断言。

### 真实红阶段

命令：`npx vitest run --maxWorkers=1 tests/economyIteration.test.ts`

```text
Test Files  1 failed (1)
     Tests  6 failed | 3 passed (9)
Duration  3.24s
```

失败原因均为可腾格场景的成品数量：`AssertionError: expected +0 to be 1`，与目标缺陷一致；不是导入、环境或测试语法错误。此时未修改产品实现。

### 真实绿阶段

命令：`npx vitest run --maxWorkers=1 tests/economyIteration.test.ts tests/craft.test.ts`

```text
Test Files  2 passed (2)
     Tests  34 passed (34)
Duration  2.35s
```

- 本轮变更文件：`server/net.ts`、`tests/economyIteration.test.ts`、`tests/craft.test.ts`、本日志。
- 边界：未修改配方数量/金额、未改函数签名或数据库结构；本轮验证真实处理器与内存房间，不包含浏览器界面或网络端到端。
- 父会话复核：审查副本事务未改任何其它角色字段、失败不触碰原槽位；独立重跑相同定向命令，2 文件 / 34 用例通过（1.16s），`git diff --check` 退出 0。
- 本地提交：`fix(craft): 满包打造使用耗材腾出的空间`，SHA 在下一轮日志与最终交付中记录。

## 第 2 轮：采集悬赏未完成交差时使用正确量词

- 子任务：`round2_bounty_feedback`，本轮为产品提示缺陷修复；第 1 轮由父会话提交为 `2b29b4af5eef96342e94e22a5981f36721f72a2c`，本轮开始时工作区干净，未再派子任务、未提交。
- 前轮复核：`handleCraft` 在等级、材料、五铢校验后复制背包和槽位对象，副本成功后才替换原背包；失败不会扣钱或改原槽位，三个真实配方的 9 例回归在本轮红、绿阶段均通过，未发现需补改之处。
- 真实调用依据：`shared/protocol.ts` 接受无参数 `bountyClaim`，`server/net.ts` 的消息分支直接调用 `handleBountyClaim`；是否完成由服务端判断。`client/ui/Menu.ts` 也会发送该命令，且其剩余数量显示与 `server/combatResolve.ts` 的完成提示都已使用 `shared/bounty.ts` 的 `bountyUnit`。
- 根因：`handleBountyClaim` 在未完成分支固定拼接“只”，导致四张采集悬赏显示“采竹笋 还差 8 只”等错误，与同一悬赏的界面、完成提示不一致。
- 最小修改：只给 `server/net.ts` 增加已有 `bountyUnit` 的导入并替换该提示的量词；继续把类别规则留在共享领域 helper，不改完成判定、奖励、表中数值或函数签名。
- 新增回归：`tests/economyIteration.test.ts` 覆盖全部 8 张悬赏的进度 0 和 `need - 1`，共 16 例；通过真实接单与交差处理器验证剩余数字和量词，未完成拒绝时悬赏对象、进度、五铢、经验和完成次数均不变。

### 真实红阶段

命令：`npx vitest run --maxWorkers=1 tests/economyIteration.test.ts`

```text
Test Files  1 failed (1)
     Tests  8 failed | 17 passed (25)
Duration  934ms
```

8 个失败均来自四张采集悬赏的两档进度：例如期望 `采竹笋 还差 8 份`，实际 `采竹笋 还差 8 只`；其余 8 个打怪悬赏场景及前轮 9 例通过。此时尚未修改产品代码。

### 真实绿阶段

命令：`npx vitest run --maxWorkers=1 tests/economyIteration.test.ts tests/bounty.test.ts`

```text
Test Files  2 passed (2)
     Tests  57 passed (57)
Duration  1.30s
```

- `git diff --check` 退出 0，无输出。
- 本轮变更文件：`server/net.ts`、`tests/economyIteration.test.ts`、本日志。
- 边界：验证使用内存房间和真实处理器，协议和 UI 入口已作源码审计；未启动浏览器或网络端到端，不把本轮提示修复计为玩法或奖励逻辑修复。
- 父会话复核：仅领域 helper 复用与提示替换，未改变结算分支；独立重跑相同定向命令，2 文件 / 57 用例通过（8.62s），`git diff --check` 退出 0。
- 本地提交：`fix(bounty): 采集悬赏按份提示剩余数量`，SHA 在下一轮日志与最终交付中记录。

## 第 3 轮：采集与驿站组合事务边界审计

- 子任务：`round3_activity_boundaries`，本轮为**审计/测试强化，未修复产品代码**；开始时工作区干净，未再派子任务、未提交。
- 前轮提交：第 1 轮 `2b29b4af5eef96342e94e22a5981f36721f72a2c`；第 2 轮 `22d150c898a874342083916ad964d73db637a5f9`。
- 前轮复核：打造先在隔离背包扣材料和放成品、成功后才提交背包与扣款，失败不会污染原槽位；悬赏未完成提示复用既有 `bountyUnit`，类别规则没有复制到编排层。本轮无进一步产品修改。
- 调用依据：`shared/protocol.ts` 的 `gather`/`travel` 分支分别以 `isGatherId`/`isWaystationId` 收窄 ID，`server/net.ts` 的消息分支调用对应真实处理器。
- 采集审计：`handleGather` 只有 `addItem` 成功后才设置冷却、调用 `bumpBounty` 和标记存档；`addItem` 优先叠入已有材料栈再检查空格；`bumpBounty` 在进度到上限后停止增加且只在首次到达上限时发完成提示。现有顺序已满足整笔成功/失败语义。
- 驿站审计：`handleTravel` 在踏勘和车费校验成功后才扣费、调用 `teleport` 清除在途状态；车费比较使用 `<`，恰好够付与免费回村均应成功。拒绝分支没有提前清除路径或蓄气。
- 新增独立 `tests/economyActivityBoundaries.test.ts` 共 9 例：保底/上限产量各覆盖满包失败后原地腾格重试，以及满包材料叠栈后跨两节点采集的进度封顶/单次完成提示（4 例）；未踏勘或钱不足时完整角色状态与待保存调用不变（2 例）；两档付费和免费回村的恰好车费成功及在途状态清理（3 例）。
- 这些场景使用真实内存房间、背包和活动处理器；仅固定 `Math.random` 来稳定产量，并观察真实 `markDirty` 调用，不新增测试共享设施。

### 首次验证即绿，无红阶段

没有发现新的产品缺陷，因此没有红阶段；未人为改坏实现或把测试环境错误计为产品失败。

命令：`npx vitest run --maxWorkers=1 tests/economyActivityBoundaries.test.ts`

```text
Test Files  1 passed (1)
     Tests  9 passed (9)
Duration  94.30s
```

- 本轮仅新增测试与追加本日志，不改产品代码、数值、签名、数据库 schema 或其它任务文件。
- 边界：验证处理器同步事务和状态副作用，不含浏览器、真实网络或持久化仓储端到端；未将审计计为第 3 个产品缺陷修复。
### 组合回归

命令：`npx vitest run --maxWorkers=1 tests/economyActivityBoundaries.test.ts tests/economyIteration.test.ts tests/gather.test.ts tests/travel.test.ts`

```text
Test Files  4 passed (4)
     Tests  71 passed (71)
Duration  28.83s
```

- 前两轮 25 例持续通过；`git diff --check` 退出 0，无输出。
- 父会话复核：审查新增 9 例使用真实状态/处理器，随机数固定仅用于稳定产量，未复制被测实现；未发现需要补改的产品代码。最终组合测试与类型检查见下文。
- 本轮本地提交：`test(economy): 锁定采集与驿站的事务边界`；SHA 在最终交付回执中提供。


## 最终核验与交付边界

- 三个子任务按第 1 → 第 2 → 第 3 轮串行执行并完成，均未自行提交或继续派子任务；父会话逐轮复核、真实重跑、分别本地提交。
- 产品结果：修复满包打造可用材料腾格的事务顺序；修复采集悬赏剩余数量量词；第 3 轮仅审计/测试强化，没有第 3 个产品修复。
- 新增用例：打造 9 例、悬赏提示 16 例、活动组合事务 9 例，共 34 例；另外只修正 1 个既有打造失败用例的前提。

父会话最终独立执行：

```sh
npx vitest run --maxWorkers=1 tests/economyIteration.test.ts tests/economyActivityBoundaries.test.ts tests/craft.test.ts tests/bounty.test.ts tests/gather.test.ts tests/shop.test.ts tests/travel.test.ts tests/waystation.test.ts
npm run typecheck
git diff --check
```

```text
Test Files  8 passed (8)
     Tests  166 passed (166)
Duration  7.77s

typecheck: tsc --noEmit, exit 0
差异检查: exit 0，无输出
```

- 最终变更文件：`server/net.ts`、`tests/craft.test.ts`、`tests/economyIteration.test.ts`、`tests/economyActivityBoundaries.test.ts`、本日志。
- 已核验范围：内存房间中的真实处理器、背包状态及同步事务副作用；没有访问远端、生产或部署，没有升级依赖，也未改其它任务模块。
- 遗留验证边界：未执行浏览器、真实 WebSocket、持久化仓储端到端或全量测试；全量测试按任务约定由协调会话集中运行。当前未发现需要交接修复的范围外问题。
