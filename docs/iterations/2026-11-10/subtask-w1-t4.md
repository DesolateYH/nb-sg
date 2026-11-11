# W1-T4 存档、背包与停机收尾

基线分支：`iterate/2026-11-06-20x3`。工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w1`。
文件所有权：`server/persistence.ts`、`server/inventory.ts`、`server/application/saveCoordinator.ts`、
`server/index.ts`、`server/domain/profileRepository.ts`、`shared/domain/player/profile.ts`，以及本任务测试。

依赖：`node_modules` 已软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未升级依赖。

---

## 第 1 轮：停机时给客户端发 `CLOSE_SERVER_CLOSING`

**审计与调用依据**

`shared/protocol.ts` 定义了 `CLOSE_SERVER_CLOSING = 4001`，注释写明「服务器主动关闭时用的
WebSocket 关闭码」，`client/net/Connection.ts` 的 `onClose` 也专门认这个码，给出
「服务器正在重启，稍后自动接回」的提示。但 `server/index.ts` 的停机流程走的是
`client.terminate()` —— 直接销毁 socket，不发关闭帧，客户端只看到 1006（异常断开），
于是那一整支判断成了死代码。W1-T1 在第 4 轮的遗留风险里明确记下了这条
（「修它要动 server/index.ts，不在本任务所有权内，留给协调会话决定」），本轮它正好在本任务所有权内。

**回归（先红）**

`tests/serverShutdown.test.ts` 增加一条：真实 `ws` 客户端 join 之后启动 `handle.close()`，
断言客户端收到的关闭码是 `CLOSE_SERVER_CLOSING`。

- 红：`npx vitest run --maxWorkers=1 tests/serverShutdown.test.ts`
  → 退出 1，实际拿到 `1006`，`expected 1006 to be 4001`。

**最小修复**

`server/index.ts` 的停机收尾改成：先给每条连接发一条带 4001 的关闭帧，等
`CLOSE_HANDSHAKE_MS`（200ms）让帧发出去，再 `terminate()` 兜底。两个细节：

- **先 `resume()`**：这些连接在停机一开始就 `pause()` 了（不让收尾期间还有消息改状态），
  不恢复读不到客户端回的关闭帧，握手会一直挂着。恢复是安全的 —— 所有玩家在第 3 步
  就已 `removePlayer`，此后到达的消息在 `handleMessage` 里查不到 `room.clients`。
- **不能等 ws 的 closeTimeout（30 秒）**：部署宽限期只有 10 秒，全等就是被 SIGKILL，
  所以固定等 200ms 后直接掐掉回不来的连接。

- 绿：`npx vitest run --maxWorkers=1 tests/serverShutdown.test.ts tests/server.startup.test.ts tests/saveOnDisconnect.test.ts`
  → 退出 0，`3 passed (3)`、`15 passed (15)`。

**改动文件**：`server/index.ts`、`tests/serverShutdown.test.ts`

---

## 第 2 轮：Store 构造失败时不再留下半初始化资源

**审计与调用依据**

`DEFERRED.md` 的「建议下一轮优先看的地方」第一条：`server/index.ts` 的启动失败清理
已覆盖端口占用，未覆盖 `Store` 构造本身抛错（磁盘路径不可写）时的半初始化状态。
核对代码确认：`new Store(dbPath)` 排在 `http.createServer(app)` 与
`new WebSocketServer({ server })` **之后**，而回收 `httpServer` / `wss` / `store`
的 `try/catch` 只包着后面的 `listen`。于是磁盘路径不可写、库文件损坏时，
`new Store` 抛出的那一刻底下已经挂着一个 http server 和它的 ws 监听，
那次抛掷直接穿出 `startServer`，谁也回收不了。

**回归（先红）**

`tests/server.startup.test.ts` 增加一条：`vi.spyOn(http, 'createServer')` 之后
用不可写的路径调 `startServer`，断言它 reject，并且**一次 `http.createServer`
都不该发生**。

- 红：`npx vitest run --maxWorkers=1 tests/server.startup.test.ts`
  → 退出 1，`Number of calls: 1`（`http.createServer` 在 Store 抛错前就被调了）。

**最小修复**

把 `const store = opts.repo ? null : new Store(dbPath)` 挪到 `http.createServer`
之前（`app` 之后）。失败时一样资源都没有，连清理代码都不用多写；
`Room` 仍然在构造时拿到仓储，`opts.repo` 注入路径不变。

顺带把第 1 轮的 `CLOSE_HANDSHAKE_MS` 从 200ms 调到 100ms：`serverShutdown.test.ts`
里「重试等待不越过剩余保存期限」那条用的是 40ms 期限、断言总耗时 `< 300ms`，
200ms 的握手等待贴着上限；100ms 对一条几十字节的关闭帧仍然富余。

- 绿：`npx vitest run --maxWorkers=1 tests/server.startup.test.ts tests/serverShutdown.test.ts`
  → 退出 0，`2 passed (2)`、`11 passed (11)`。

**改动文件**：`server/index.ts`、`tests/server.startup.test.ts`

---

## 第 3 轮：巨型有限经验不再能把升级 while 循环跑飞

**审计与调用依据**

`restoreProfile` 对经验的校验是
`Number.isSafeInteger(saved.exp) && saved.exp >= 0 ? saved.exp : 0`，
注释写「尤其不能让 Infinity 经验进入升级的 while 循环」。可它只挡住了非有限值：
`Number.MAX_SAFE_INTEGER` 是有限值，照样通过。而 `grantExp`
（`server/combatResolve.ts`）是 `while (p.exp >= expToNext(p.level))` 逐级往上走 ——
一个 3 级、经验 `MAX_SAFE_INTEGER` 的存档，下一次经验结算要跑约 3e13 次循环，
每轮还往 `room.events` 推一条 `levelup`：内存先爆，进程再卡死。
SQLite 的 INTEGER 列存得下这个数，`Store.load` 也原样读出来（仓储类型不等于运行时校验）。

**回归（先红）**

`tests/profileRestore.test.ts` 增加一条：经 `Store` 存一个 `level: 3,
exp: Number.MAX_SAFE_INTEGER` 的存档，确认 `load` 原样读回，再 `restoreProfile`，
断言经验被夹到 `expToNext(3) - 1`，并接着调一次 `grantExp` 断言只升一级。

- 红：`npx vitest run --maxWorkers=1 tests/profileRestore.test.ts`
  → 退出 1，`expected 9007199254740991 to be 299`。

**最小修复**

`shared/domain/player/profile.ts` 在恢复经验之后补一条：
`if (p.exp >= expToNext(p.level)) p.exp = expToNext(p.level) - 1`。
经验必须落在 `[0, expToNext(level))` 里，这是 `grantExp` 循环不跑飞的前提。
导入 `shared/constants.ts` 的 `expToNext`，不新增常量、不改 `grantExp`（不在本任务所有权）。

**同步修正一条既有断言**：`tests/profileRestore.test.ts` 的
「非法等级 %s 不进入角色状态」原来断言 `p.exp === TRAINED.exp`（120）。
等级非法回退到 1 级之后，120 越过了 1 级的门槛 100 —— 正是同一类「越门的经验」。
改成断言 `p.exp === expToNext(1) - 1`（99）。这是本轮唯一改动的既有断言，
已在这里明确标出：它不是为了让修复通过而放松，而是旧断言本身允许了越门经验。

- 绿：`npx vitest run --maxWorkers=1 tests/profileRestore.test.ts tests/profileLegacyRestore.test.ts tests/saveOnDisconnect.test.ts tests/serverShutdown.test.ts tests/server.offlineFull.test.ts tests/server.startup.test.ts tests/persistence.test.ts tests/inventory.test.ts tests/saveCoordinator.test.ts tests/server.join.test.ts tests/server.useitem.test.ts tests/shop.test.ts tests/craft.test.ts tests/gather.test.ts tests/bounty.test.ts tests/economyIteration.test.ts tests/economyActivityBoundaries.test.ts`
  → 退出 0，`17 passed (17)`、`287 passed (287)`。

**改动文件**：`shared/domain/player/profile.ts`、`tests/profileRestore.test.ts`

---

## 第 4 轮：restoreProfile 自己守住「中心村永远踏勘过」

**审计与调用依据**

`server/persistence.ts` 的 `parseVisited` 注释写得很清楚：「**永远保底含中心村那一座**
—— 玩家一出生就站在那儿，存档里没有它（老存档、或者被改坏了）不该导致
『连家都传不回去』」。这条规则是对的，但它只写在**适配层**。`restoreProfile`
才是「存档进角色」的领域入口，而 `SaveCoordinator.recover` 返回的离线待保存那份
是 `profileOf` 的原样拷贝，**根本不经过 `Store.parseVisited`**。领域层自己
不守这条不变量，就等于把它寄托在「所有调用点都恰好走过仓储」上。

**回归（先红）**

`tests/profileRestore.test.ts` 增加一条：直接给 `restoreProfile` 一份
`visited: ['xigu2']`（缺中心村）的存档，断言恢复出来的 `p.visited` 保底含
`HOME_STATION`。

- 红：`npx vitest run --maxWorkers=1 tests/profileRestore.test.ts`
  → 退出 1，`expected [ 'xigu2' ] to deeply equal [ 'cun', 'xigu2' ]`。

**最小修复**

`shared/domain/player/profile.ts` 在 `p.visited = [...saved.visited]` 之后补一条
`if (!p.visited.includes(HOME_STATION)) p.visited.unshift(HOME_STATION)`。
`unshift` 与 `parseVisited` 的 Set 初始化顺序一致（中心村永远在第一个）。
只在缺失时补，正常存档一个字都不动。

- 绿：`npx vitest run --maxWorkers=1 tests/profileRestore.test.ts tests/profileLegacyRestore.test.ts tests/saveOnDisconnect.test.ts tests/serverShutdown.test.ts tests/server.offlineFull.test.ts tests/server.startup.test.ts`
  → 退出 0，`6 passed (6)`、`49 passed (49)`。

**改动文件**：`shared/domain/player/profile.ts`、`tests/profileRestore.test.ts`

---

## 第 5 轮：存档解析器的外部输入边界审计

**标记：审计 / 测试强化，未修复产品代码。**

**审计与调用依据**

前四轮修完之后，把本任务所有权里「实现正确、但没有任何断言盯着」的解析边界
固化成回归。候选都来自 `server/persistence.ts` 的 `parse*` 系列：

1. **`parseVisited` 是整个存档解析器里唯一没有直接用例的一个**。
   `parseInventory` / `parseEquipped` / `parseBounty` / `parseStats` 都有
   「损坏 → 退化」的用例，只有踏勘列一直没被直接测过（只在旧表兼容用例里
   顺带覆盖了「列不存在」这一种）。而它承担的正是「中心村永远保底」这条
   用户可见的不变量。
2. **背包额度按「有效条目数」算，不是按原数组下标算**。原有用例只测了
   「9 件有效东西只读 8 件」，没测「五铢格 / 认不出的条目不占额度」——
   而那正是 `parseInventory` 里 `continue` 与 `break` 两条分支的差别。

**做法**

先写断言，再跑。**这两条都是既有代码已经做对的**，所以没有 RED 可跑
（不制造失败、也不伪造失败）：

- `tests/persistence.test.ts` 新增 `踏勘存档校验` 一组 5 条：原样读回、
  非 JSON 退化、非数组退化、认不出的 id 丢掉 + 去重 + 中心村保底、
  以及「踏勘列损坏的角色恢复之后仍然认得中心村」（把解析器行为和
  `handleTravel` 用的 `p.visited.includes(dest.id)` 接起来）。
- 同文件新增 2 条背包额度回归：7 件 + 五铢 + 第 8 件 = 8 件；
  8 件有效东西前面塞两条垃圾也一件不少。

- 跑：`npx vitest run --maxWorkers=1 tests/persistence.test.ts`
  → 退出 0，`1 passed (1)`、`29 passed (29)`（新增 7 条，全部一次通过）。

**改动文件**：`tests/persistence.test.ts`（仅测试，无产品代码改动）

---

## 汇总

### 5 轮执行情况

| 轮次 | 结果 | 产品代码 | 本地 commit |
| --- | --- | --- | --- |
| 1 | 修复：停机发 `CLOSE_SERVER_CLOSING`，客户端不再只看到 1006 | `server/index.ts` | `a3471ed` |
| 2 | 修复：Store 抛错时不再留下已建的 http / ws 资源 | `server/index.ts` | `2acb2e4` |
| 3 | 修复：越门的经验夹回门槛内，不再跑飞升级 while 循环 | `shared/domain/player/profile.ts` | `82ab7d7` |
| 4 | 修复：中心村永远在踏勘列表里，不再只靠适配层兜 | `shared/domain/player/profile.ts` | `25f784f` |
| 5 | 审计 / 测试强化：固化踏勘解析与背包额度边界（未改产品代码） | 无 | `9e61092` |

5 轮里 4 轮含产品代码修复、1 轮为明确标记的场景回归审计。每轮都有真实
红→绿（第 5 轮按协议没有 RED：被审计的代码已经做对了，不制造失败）。

### 变更文件

产品代码：
- `server/index.ts`（停机关闭帧 + `CLOSE_HANDSHAKE_MS`；Store 建在建表/补列
  之前，失败时不留半初始化资源）
- `shared/domain/player/profile.ts`（经验夹到 `[0, expToNext(level))`；
  中心村保底进 `visited`）

测试：
- `tests/serverShutdown.test.ts`（+1 条关闭码回归）
- `tests/server.startup.test.ts`（+1 条 Store 抛错资源回归）
- `tests/profileRestore.test.ts`（+2 条回归；同步修正 1 条既有断言，见第 3 轮）
- `tests/persistence.test.ts`（+7 条解析器边界审计）

文档：
- `docs/iterations/2026-11-10/subtask-w1-t4.md`（本日志）

### 最终验证

- 定向测试（第 1 批，覆盖本任务全部所有权文件）：
  `npx vitest run --maxWorkers=1 tests/persistence.test.ts tests/inventory.test.ts tests/saveCoordinator.test.ts tests/profileRestore.test.ts tests/profileLegacyRestore.test.ts tests/saveOnDisconnect.test.ts tests/serverShutdown.test.ts tests/server.offlineFull.test.ts tests/server.startup.test.ts tests/server.join.test.ts tests/server.useitem.test.ts tests/shop.test.ts tests/craft.test.ts tests/gather.test.ts tests/bounty.test.ts tests/economyIteration.test.ts tests/economyActivityBoundaries.test.ts tests/stats.test.ts tests/recall.test.ts tests/worldRoomIteration.test.ts tests/buildSelf.test.ts`
  → 退出 0，`21 passed (21)`、`339 passed (339)`。
- 定向测试（第 2 批，邻接的结算 / 连接 / 社交用例）：
  `npx vitest run --maxWorkers=1 tests/server.connection.test.ts tests/connection.test.ts tests/simulationIteration.test.ts tests/server.drops.test.ts tests/duel.test.ts tests/socialIteration.test.ts tests/socialDuelEndIteration.test.ts tests/worldIteration.test.ts tests/party.test.ts tests/achievement.test.ts tests/equip.test.ts tests/equipBoundaries.test.ts tests/classes.test.ts tests/combatIteration.test.ts tests/combatIterationDuel.test.ts`
  → 退出 0，`15 passed (15)`、`271 passed (271)`。
- `npm run typecheck` → 退出 0。
- `git diff --check` → 无输出。
- 工作区干净，5 笔提交都在本 worktree 本地（`a3471ed`..`9e61092`）。

### 遗留风险

- **`restoreProfile` 对容器字段的类型违规输入仍会抛**。审计时 fuzz 到
  `inventory: null` / `visited: null` 会抛 `TypeError`（`visited: 'cun'`
  更糟，会静默散成 `['c','u','n']`）。生产路径走不到：`Store.parse*` 与
  `profileOf` 都产出合法容器，`net.ts` 的 `handleMessage` 也有 try/catch
  兜底（最坏是那条连接被 INTERNAL_ERROR 断开）。没有为了「够不到」的场景
  去复制一遍 `Store.parse*` 的校验。
- **`retire` 的立刻写没有预算**。周期 `flush` 有 500ms 预算，但 `retire`
  的「断线即落盘」是一次同步 `save`，库被外部写者占住时每条要等满
  `busy_timeout = 200ms`。满房 20 人同时断线最坏让事件循环卡 4 秒。
  改动它要给协调者加跨调用的时间预算，超出本轮范围。
- **巨型等级仍然保留**。`level = MAX_SAFE_INTEGER` 是合法安全整数，
  恢复后 `maxHp` 会变成 1.8e17（无敌）。这是既有约定「保留安全整数上界、
  不对正常进度设新上限」的直接后果，本轮没有为它破例（经验那条不同：
  它会驱动一个不收敛的 while，是崩溃不是平衡）。
- **`parseEquipped` 的 `in` 风格**、**`consumeItem` 不认货币 `wuzhu`**：
  DEFERRED.md 已逐条评估并拒绝（无可观测行为变化），本轮未重复。
- **全量测试、构建与真实浏览器验证**由协调会话集中执行；本轮只跑定向用例。
