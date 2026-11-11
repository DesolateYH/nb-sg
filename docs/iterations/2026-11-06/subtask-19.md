# 19 目标引导与成就：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106`
- 分支：`DesolateYH/iterate-19-20261106`
- 起点：`9971457`
- 执行方式：本会话显式派出三个原生子任务，按第 1 → 2 → 3 轮串行执行；负责人审查、复验并逐轮本地提交。
- 边界：仅本任务所有权文件和本日志；不访问远端、不部署、不修改官方数值、地形、数据库 schema 或已有未跟踪文件。
- 依赖：将 `/Users/ws.qiu/orca/projects/nb-sg/node_modules` 软链至本 worktree，未安装或升级包。
- 既有规范：已读取 `CLAUDE.md` 与本日期 `plan.md`；领域规则、客户端编排与存储边界按现有 DDD 分层处理，新增或改签名遵循用户参数约定。
- 初始定向基线：`npx vitest run --maxWorkers=1 tests/targetSpots.test.ts tests/achievement.test.ts tests/stats.test.ts`，exit **0**，**3 文件 / 52 用例通过**（18:14:09 开始）。引导基线及真实红绿见第 1 轮。

## 第 1 轮

### 审计依据与问题场景

- 当前调用链：`client/scenes/GameScene.ts:501–509` 在每次 welcome 中调用同一个实例的 `guide.bind(m.token)`；`:1345–1354` 在快照同步时先 `seed`，再按走路、锁定、背包、悬赏和交差状态 `record`；`:450–451` 把设置页跳过、重看直接转发给 `skip` / `restart`。
- 修复前 `client/ui/guide.ts` 的 `bind` 无条件重读本机偏好并重置 `seeded`。`hasGuidePrefs` 遇到读取异常返回 false，`loadGuidePrefs` 返回默认空进度，`saveGuidePrefs` 吞掉写入异常，因此正在使用的内存状态会在同凭据重连时被默认值或旧存档覆盖。
- 可复现场景一：新角色首次快照已完成初始化，随后走路、攻击；引导存储读取失败，或新增进度因存储配额写入失败。相同凭据重连后进度被覆盖，增长后的战绩又触发老角色判定，预期第 3 条 `bag` 实际变为隐藏。
- 可复现场景二：老角色首次自动跳过，用户从设置页重看并已走路；读取失败或重看状态写入失败后，同凭据重连会恢复旧跳过状态或重新自动跳过，预期第 2 条 `attack` 实际变为隐藏。
- 两个场景均在真实 `Guide` 实例上模拟 Storage 读、写方法抛错，不新增非法领域输入。这里验证的是 Guide 存储边界，并未运行浏览器或声称端到端验证。`GameScene` 在调用 bind 前直接写 `sg_token` 的异常边界属于任务 20 已登记事项，本轮未越界修改。

### 最小修复与范围

- `client/ui/guide.ts`：同一非空凭据再次绑定直接返回，保留当前会话的 `prefs`、`fresh`、`seeded`。首次绑定或切换凭据仍读各自存档、重置首次快照判定；同步修正 bind 和 seed 注释，说明重连保留会话状态。
- `tests/guide.test.ts`：新增当前进度、手动重看各自的读取失败 / 写入失败回归，共 4 个用例；新增 1 个角色切换保护用例，验证切换仍读各自存档、首次老角色仍自动跳过、切回已有进度仍继续。更新现有同凭据重连用例名称及 seed 注释，与最终语义一致。
- 未修改 `shared/domain/guide.ts`、共享类型或基建；未新增依赖、未变更方法签名。本轮规则仍由领域函数决定，调整只发生在既有客户端绑定生命周期。

### 真实红绿验证

- 先只添加回归，再运行 `npx vitest run --maxWorkers=1 tests/guide.test.ts`：exit **1**，1 文件，**4 失败 / 34 通过 / 共 38 用例**，18:15:16 开始。失败原因是期望 `bag` 或 `attack`，实际得到 `null`，并非导入、语法或环境错误。
- 随后加入最小修复，用相同命令运行：exit **0**，1 文件，**38 / 38 用例通过**，18:15:41 开始。
- `git diff --check`：exit **0**。未运行全量、类型检查或构建，由父会话复验。

红阶段原始输出：

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106

 ❯ tests/guide.test.ts (38 tests | 4 failed) 10ms
     × 同凭据重连在存储读取失败时保留当前会话进度 3ms
     × 同凭据重连在存储写入失败时保留当前会话进度 0ms
     × 同凭据重连在存储读取失败时保留老角色的手动重看 0ms
     × 同凭据重连在存储写入失败时保留老角色的手动重看 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储读取失败时保留当前会话进度
 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储写入失败时保留当前会话进度
AssertionError: expected null to be 'bag' // Object.is equality

- Expected:
"bag"

+ Received:
null

 ❯ tests/guide.test.ts:277:20
    275|     // 重连第一帧的战绩已经增长，不该重新把本会话的新角色判成老角色。
    276|     g.seed({ level: 2, kills: 1, bounties: 0 })
    277|     expect(g.step).toBe('bag')
       |                    ^
    278|     expect(g.skipped).toBe(false)
    279|   })

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储读取失败时保留老角色的手动重看
 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储写入失败时保留老角色的手动重看
AssertionError: expected null to be 'attack' // Object.is equality

- Expected:
"attack"

+ Received:
null

 ❯ tests/guide.test.ts:295:20
    293|     g.bind('tok-old')
    294|     g.seed({ level: 8, kills: 40, bounties: 3 })
    295|     expect(g.step).toBe('attack')
       |                    ^
    296|     expect(g.skipped).toBe(false)
    297|   })

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 34 passed (38)
   Start at  18:15:16
   Duration  508ms (transform 79ms, setup 0ms, import 150ms, tests 10ms, environment 0ms)
```

绿阶段原始输出：

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106


 Test Files  1 passed (1)
      Tests  38 passed (38)
   Start at  18:15:41
   Duration  894ms (transform 114ms, setup 0ms, import 191ms, tests 13ms, environment 0ms)
```

### 自审与剩余边界

- 本轮修复 1 个产品缺陷；保护用例单独列出，不计为另一缺陷。
- 同凭据重连以内存会话为准，因此不会在重连时采纳其他标签页或开发者工具刚修改的本机引导偏好；新实例、刷新页面和实际角色切换仍重新读存储。
- 写入失败后刷新页面仍可能丢失未落盘偏好，这是原有客户端偏好存储的边界；本轮只保证同实例、同凭据重连不会主动清掉内存状态。
- 自审未发现角色隔离、首次老角色自动跳过或手动重看语义回归；未提交、切分支、访问远端、部署或修改其他轮次。

### 负责人审查与复验

- 子任务：`/root/round1_guide_reconnect`；已独立完成本轮审计、红绿测试和最小修复，未提交。
- 规格审查：只改同实例同凭据的重连行为；空凭据、首次绑定、切换凭据、首次老角色判定继续保留。4 个失败回归与 1 个角色切换保护用例符合真实场景，没有扩展玩法或数值。
- 代码审查：领域函数和存储适配未改，客户端生命周期只增加同凭据幂等判断，无签名或协议变更；已扫描相关 bind / seed 注释与用例名称，保持语义一致。
- 负责人重新执行 `npx vitest run --maxWorkers=1 tests/guide.test.ts`：exit **0**，**1 文件 / 38 用例通过**，18:17:09 开始；`git diff --check`：exit **0**。
- 复验通过后负责人提交本轮，提交号将在最终交付表列出。

## 第 2 轮

### 审计依据与候选取舍

- 本轮在第 1 轮提交 `7a68d99` 之后启动，重新读取 `CLAUDE.md`、本日期 `plan.md` 和本日志；进入本轮时工作树干净。
- 当前目标规则在 `shared/domain/targetSpots.ts:80–89`：无悬赏或已撤 id 返回 null，未完成按悬赏类型取完整固定刷新点 / 采集点，`bountyDone` 为真时切换为木牌。`client/ui/targetSpots.ts:34–46` 的追踪条使用同一个 `bountyDone`，不另存进度；`:75–106` 的说明按目标种类写文案，从玩家坐标选最近点，再按中心村报方位。
- 实际装配依据：`GameScene.ts:1272–1279` 给世界地图传入 `lastSelf.bounty`，`:1357–1360` 给追踪条传入同一份 `SelfNet.bounty`；`client/render/worldMapView.ts` 在地图打开的每次 update 中重算 `bountySpots` 和 `spotsFoot`，无目标时清除高亮并恢复村庄说明。`GameScene.ts:442–449` 的追踪按钮只打开地图，符合“查看位置 / 回木牌交差”共同指向地图的既有动作。
- 放弃“够数仍指旧地点 / 追踪与地图完成判据不同”的修复候选：调用链共用快照和完成规则，未发现可复现问题。放弃人为超额进度修正：`server/combatResolve.ts:164–175` 的 `bumpBounty` 已封顶 need，`server/net.ts:209–213` 的采集逐件调用这一规则，不能把正确产品代码改作缺陷修复。
- 保留欧氏距离选点、按中心村报方位、静态刷新点区别于怪物实时位置等明确玩法取舍；本轮不重开这些设计，也不增加非法输入防御来凑改动。
- 现有 `tests/targetSpots.test.ts` 已有 25 个用例，覆盖单张打怪 / 采集目标、单个达标切换、全部悬赏初始有目标及方位。尚未把真实接取、击杀 / 采集、交差状态与目标、进度、按钮和说明一起验证，因此选择完整生命周期回归，标记为 **审计/测试强化，未修复产品代码**。

### 本轮实际改动

- 只修改 `tests/targetSpots.test.ts` 和本日志第 2 轮；未修改 `shared/domain/targetSpots.ts`、`client/ui/targetSpots.ts` 或其他产品代码。
- 新增 8 个参数化场景，覆盖当前全部悬赏（4 张打怪、4 张采集）：在木牌接取 → 通过实际 `killMob` / `handleGather` 推进到差一 → 未够数回木牌交差被拒 → 够数 → 远处交差被拒仍指木牌 → 回木牌交差清空 → 再次接取恢复初始目标。
- 各状态都经 `buildSelf` 读取本人快照，再联合检查 `bountySpots` 的目标种类、名称，未完成和重新接取时位置集合与接取时一致，完成后坐标和半径切为木牌；同时检查 `trackOf` 的标题、当前进度、动作及完成标记，以及 `spotsFoot` 的刷新点 / 采集点 / 回木牌说明。交差后检查目标和追踪一起归 null，重新接取时一起恢复。静态表坐标的完整来源仍由既有用例验证，新增场景不复制产品筛表实现作为期望值。
- 采集使用当前真实采集点，每次换一处；随机来源固定为先收 1 份，差一时最后一把收 3 份，验证跨过门槛后实际进度封顶并切换到木牌。打怪使用实际生成的不同怪物，直接调用既有击杀结算，不手工改悬赏进度。Math.random spy 在每个用例后恢复。
- 新增测试辅助方法 `expectBountyViews` 只有 3 个参数，无需 args interface；没有变更协议、数据库、数值、地形、依赖、共享类型或测试基建。

### 首次即绿验证

- 新增测试后首次运行 `npx vitest run --maxWorkers=1 tests/targetSpots.test.ts`：exit **0**，**1 文件 / 33 用例通过**，其中原有 25 个、新增 8 个，18:21:53 开始。测试执行 69 ms；并行迭代负载下 transform / import 较慢，总计 57.54 秒。依赖仍使用既有 `node_modules` 软链。
- 自审后将重复的静态筛表期望收窄为生命周期前后位置集合不变的断言，再次运行相同命令：exit **0**，**1 文件 / 33 用例通过**，18:24:56 开始，2.47 秒（tests 53 ms）。最终测试代码已在这次复跑中验证。
- 没有红阶段，没有产品修复；未人为制造失败或把首次即绿写成红绿修复。
- `git diff --check`：exit **0**。未运行全量、类型检查或构建，留给父会话独立复验。

首次定向验证原始摘要：

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106

 Test Files  1 passed (1)
      Tests  33 passed (33)
   Start at  18:21:53
   Duration  57.54s (transform 16.47s, setup 0ms, import 48.26s, tests 69ms, environment 0ms)
```

### 自审与验证边界

- 本轮新增 8 个真实状态流程场景，修复产品缺陷数为 **0**；新增测试首次即绿。目标范围内未发现可安全复现的低风险产品问题，因此未改正确产品代码。
- 本轮验证服务端实际接取、进度结算与交差规则，加上客户端纯数据函数的联合结果；没有启动浏览器、执行 DOM / Phaser 点击或通过 WS 传输，不能据此声称地图绘制或端到端交互已验证。地图刷新和追踪按钮的装配仅作只读调用审计。
- 只在单测房间中设置玩家等级与站位，不使用持久化仓储；没有访问远端、生产、部署或根目录 `sg.db`。未提交、切分支、再派子任务或修改其他轮次与已有未跟踪文件。
- 自审确认现有领域、UI 与存储分层未变化，随机 mock 有恢复，所有 8 张悬赏都使用真实表项和结算路径。父会话继续负责差异审查、独立复验与本地提交。

### 负责人审查与复验

- 子任务：`/root/round2_target_spots`；在第 1 轮提交后串行启动，已完成独立调用审计与场景强化，未提交。
- 规格审查：这轮明确为审计与测试强化，新增的 8 个场景走现有表项、实际结算和本人快照，没有制造产品缺陷或修改正确规则。
- 代码审查：房间与角色逐例独立，击杀目标和采集点不重复，随机源在 `afterEach` 恢复；只改变所属测试和日志，未碰共享基建、类型、地形或数值。
- 负责人重新执行 `npx vitest run --maxWorkers=1 tests/targetSpots.test.ts`：exit **0**，**1 文件 / 33 用例通过**，18:24:52 开始；`git diff --check`：exit **0**。
- 复验通过后负责人提交本轮，提交号将在最终交付表列出。

## 第 3 轮

### 审计依据与候选取舍

- 本轮在第 2 轮提交 `3cd7803` 之后串行启动，重新读取 `CLAUDE.md`、本日期 `plan.md` 和本日志；工作树起初干净，没有再派子任务。
- 成就的实际入口：`GameScene.ts:1518–1534` 用当前等级、本人战绩与已踏勘驿站调用 `achievedIds`，首次仅记已知集合，后续为新 id 提示；`Menu.ts:736–747` 用相同三项输入派生计数、各条进度和是否达成，并用 `Math.min(got, need)` 限制展示。`shared/achievement.ts:52–98` 的门槛与聚合规则一致，`noDeath` 死亡后归零是明确设计，不作永久解锁修改。
- 真实记账依据：`combatResolve.ts:178–203` 的 `killMob` 给击杀者累计总击杀，精英同时加精英数；`:241–257` 的受伤死亡路径加阵亡数；`net.ts:513–542` 只有在实际成功交差后才加悬赏数。`loop.ts:288–301` 和 `:362–385` 将等级、击杀、战绩和已踏勘记录放入世界 / 本人快照。
- 榜单实际入口：`GameScene.ts:1320–1324` 从远端角色拼 `id / nickname / cls / level / kills`；`Menu.ts:426–449` 把 others 放前、本人放后交给 `rankPlayers`，返回的 `id` 用于本人识别、邀请和切磋目标，`cls` 用于职业名称。`shared/stats.ts:66–67` 复制数组后按等级、击杀排序，保留原行对象和稳定同分顺序，未发现字段丢失或原数组被改的问题。
- 放弃“改变同分排序”“把 noDeath 永久保存”“补非法存档 / 大数防御”等候选：前两者改变既有玩法或展示约定，后者缺少本轮真实场景依据；不把榜单覆盖范围视为本轮缺陷。现有成就用例主要直接拼输入，战绩用例只验单次记账，榜单也尚未覆盖同名、同分、本人混排，因此本轮选择 **审计/测试强化，未修复产品代码**。

### 本轮实际改动

- `tests/achievement.test.ts` 新增 5 个场景：正常累计进度停在 49 杀 / 0 精英、99 杀 / 1 精英、199 杀 / 9 精英后，由实际生成的普通怪或精英执行最后一次 `killMob`，经 `buildWorld` / `buildSelf` 读取数据，分别验证新解锁 `kill50 + elite1`、`noDeath`、`kill200 + elite10`，以及战绩和成就计数同步。
- 第 5 次悬赏场景把已有成功交差数设为 4，本次接取、每只目标击杀和交差均走实际服务端函数；打够时仍是 4、`bounty5` 尚未解锁，成功交差后变 5 并新增该成就，重复交差不再记账。没有直接改本次悬赏进度或手工加第 5 笔。
- 阵亡场景使用正常满成就累计记录，把玩家置于真实怪物攻击范围内、当前血量设为 1，由 `resolveMobAttack` 触发死亡；本人快照中阵亡数增加 1，只有 `noDeath` 消失且进度归零，等级、击杀、精英、悬赏、探索的其他 10 项成就仍在，计数同步减 1。这里保留既有死亡取舍，没有修改成就领域规则。
- `tests/stats.test.ts` 新增 1 个 4 人场景：真实房间生成快照，其中 3 个角色同昵称、同等级、同击杀但职业与 id 不同；按组队页的方式先放远端、最后放本人，再混入更高等级的榜首，验证排序后全部 id 和职业仍对应原对象，同分顺序仍是两名远端后本人，本人只出现一次。冻结输入数组和行对象，并与排序前的深拷贝对照，验证榜单输入和世界快照未变。
- 只新增本文件局部 helper，最多 2 个参数，无需 args interface；未修改 `shared/achievement.ts`、`shared/stats.ts`、共享基建、协议、存储或其他产品代码。仍由领域函数决定规则、服务端执行记账，测试读取现有快照适配结果，没有迁移签名或新增依赖。

### 首次即绿验证

- 新增测试后首次运行 `npx vitest run --maxWorkers=1 tests/achievement.test.ts tests/stats.test.ts`：exit **0**，**2 文件 / 33 用例通过**，18:29:15 开始，1.07 秒（tests 22 ms）。其中成就原有 13 个 + 新增 5 个 = 18 个；战绩原有 14 个 + 新增 1 个 = 15 个。
- 没有红阶段、没有产品修复，也没有人为改坏实现制造失败。新增测试首次即绿，产品缺陷修复数为 **0**。
- `git diff --check`：exit **0**。类型检查、最终四个定向文件的联合复验与提交留给父会话；没有运行全量、构建或浏览器。

首次定向验证原始摘要：

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106

 Test Files  2 passed (2)
      Tests  33 passed (33)
   Start at  18:29:15
   Duration  1.07s (transform 287ms, setup 0ms, import 506ms, tests 22ms, environment 0ms)
```

### 自审与验证边界

- 本轮补齐真实结算到快照、再到共享成就 / 排行榜函数的联合场景。既有累计进度和当前血量为正常测试初态；只有门槛前的最后一笔、当前悬赏过程和本次阵亡使用实际结算，不声称从建号起完整游玩。
- 排行榜测试复现调用方的数据拼接，未执行 `Menu.renderParty` 的 HTML、按钮点击或 Phaser；成就未验证 `GameScene.checkAchievements` 的提示音、首帧静默与 DOM 进度条。上述调用只做只读审计，不能据此声称浏览器或端到端验证通过。
- 每例使用独立房间和实际生成的怪物，无全局随机 mock、持久化数据库或网络连接；冻结仅作用于新建快照 / 测试行，不冻结房间里的玩家实体。
- 自审未发现分层、参数、角色身份隔离或输入变更问题。没有提交、切分支、访问远端、部署、修改其他轮次或既有未跟踪文件；最终验证节保留给父会话。

### 负责人审查与复验

- 子任务：`/root/round3_achievements_stats`；在第 2 轮提交后串行启动并完成本轮，没有第四个子任务。
- 规格审查：本轮为审计与测试强化，五个成就场景和一个榜单场景围绕正常累计记录与真实结算，没有修改门槛、永久解锁取舍、同分排序或榜单覆盖范围。
- 代码审查：领域与统计产品代码未变；测试初态与实际结算边界明确，所有房间相互独立，无额外随机 mock、网络或文件数据库。新增 helper 均不超过 3 个参数；排序测试保留并核对原行对象的 id、职业及本人身份。
- 负责人以最终四文件联合命令独立复验本轮及前两轮：exit **0**，**4 文件 / 104 用例通过**（包含本轮成就 18 例、战绩 15 例），18:31:14 开始。`npm run typecheck` 和 `git diff --check` 均为 exit **0**，详见下节。
- 复验通过后负责人提交第 3 轮与最终记录，本次提交 SHA 在最终调度回报中给出。

## 最终验证

### 三个子任务的执行与提交

| 轮次 | 原生子任务 | 实际结果 | 新增用例 | 负责人本地提交 |
|---|---|---|---:|---|
| 1 | `/root/round1_guide_reconnect` | 完成；修复同凭据重连覆盖内存引导状态，真实 4 红后转绿 | 5 | `7a68d99` |
| 2 | `/root/round2_target_spots` | 完成；8 张悬赏全流程审计/测试强化，未修复产品代码，首次即绿 | 8 | `3cd7803` |
| 3 | `/root/round3_achievements_stats` | 完成；真实结算到成就与榜单身份审计/测试强化，未修复产品代码，首次即绿 | 6 | 包含本节的第 3 轮提交，SHA 见最终调度回报 |

三个子任务按 1 → 2 → 3 串行启动，后轮均在前轮负责人复验并提交后才启动；没有派出第四个任务或额外 reviewer。负责人逐轮完成规格审查和代码审查，各子任务均未提交，三个本地提交均由负责人执行。

### 负责人最终命令与真实输出

`npx vitest run --maxWorkers=1 tests/guide.test.ts tests/targetSpots.test.ts tests/achievement.test.ts tests/stats.test.ts`：exit **0**，**4 文件 / 104 用例通过**，其中 guide **38**、targetSpots **33**、achievement **18**、stats **15**，合计新增 **19** 例。

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106

 Test Files  4 passed (4)
      Tests  104 passed (104)
   Start at  18:31:14
   Duration  3.04s (transform 560ms, setup 0ms, import 1.10s, tests 55ms, environment 1ms)
```

`npm run typecheck`：exit **0**，无类型诊断。

```text
> nb-sg@1.0.0 typecheck
> tsc --noEmit
```

`git diff --check`：exit **0**，无输出；提交前补齐本记录后再次检查。

### 变更文件与交付边界

- 产品代码：`client/ui/guide.ts`。
- 所属测试：`tests/guide.test.ts`、`tests/targetSpots.test.ts`、`tests/achievement.test.ts`、`tests/stats.test.ts`。
- 执行日志：`docs/iterations/2026-11-06/subtask-19.md`。
- `shared/domain/guide.ts`、`shared/domain/targetSpots.ts`、`shared/achievement.ts`、`shared/stats.ts`、`client/ui/targetSpots.ts` 均经审计，没有为凑轮次改正确产品代码。没有修改其他任务、共享类型或基建、已有未跟踪文件、官方数值、地形、数据库 schema 或依赖清单。
- 只在本工作区和原分支本地提交，没有访问远端、生产或部署。没有运行全量测试，按任务要求留给协调会话集中执行；没有运行构建或浏览器验证。
- 剩余边界：同凭据重连使用当前内存引导状态，不采纳其他标签页刚改的引导偏好；写失败后刷新页面仍可能丢失尚未落盘的状态。`GameScene` 中凭据直接写 localStorage 的异常边界属于任务 20 已登记范围，本任务未改。
- 测试覆盖服务端处理、本人/世界快照和客户端纯数据规则的联合结果，未验证 DOM、Phaser 绘制、按钮、提示音或 WS 端到端；不能将本次定向测试结果等同全局或浏览器验收。
