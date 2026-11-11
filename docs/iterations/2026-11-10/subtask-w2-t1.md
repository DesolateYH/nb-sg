# W2-T1 连接生命周期 — 5 轮自我迭代日志

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w2`
- 分支：`DesolateYH/iter-20261110-w2`（基线 `iterate/2026-11-06-20x3`）
- 所有权：`client/net/Connection.ts`、`client/net/idleWatch.ts`、`client/ui/connMask.ts`、`client/main.ts`
- 测试命令：`npx vitest run --maxWorkers=1 <相关文件>`

## 基线

`npx vitest run --maxWorkers=1 tests/connection.test.ts tests/connMask.test.ts tests/connectionWatch.test.ts`
→ 3 files / 73 tests passed。

---

## 第 1 轮：手动重试后遮罩闪没（产品修复）

**问题**：`retry()` 会把 `attempt` 清零（玩家重新起一轮，退避从头算），而
`maskView` 用 `attempt === 0` 表示「第一次入场、画面本来就是空的、不用盖」。
于是玩家点「重试」之后，整个重连途中（dial → welcome → first）遮罩闪没，
只有再次失败才重新出现。玩家看到的是：终止遮罩 → 空画面 → 又一条遮罩。

**依据**：`client/net/Connection.ts` 的 `retry()` 与 `client/ui/connMask.ts`
的 `maskView`；`tests/connection.test.ts` 已有「次数耗尽就终止，并给出手动入口」
用例，但没有跟遮罩串起来。

**改动**：
- `ConnState` 增加 `resumed: boolean`（「这一轮是不是玩家手动重开的」），
  `open()` 置 false、`retry()` 置 true。
- `maskView` 只在 `!s.resumed && s.attempt === 0` 时判定为首次入场；
  `resumed` 且 attempt 为 0 时不写「第 0 次」。

**红**：`npx vitest run --maxWorkers=1 tests/connection.test.ts tests/connMask.test.ts`
→ 2 files failed，3 failed | 60 passed (63)。
**绿**：同命令 → 2 files passed，63 tests passed。
**提交**：`3894b25 fix(net): 手动重试的一轮不再被当成首次入场——重连途中遮罩不闪没`

---

## 第 2 轮：快照与事件消息补全形状校验（产品修复）

**问题**：消息泵只校验 `snapshot.players` 是不是数组，随后把原始消息交给场景。
而 `GameScene.applySnapshot` / `netToState` 对 `self`、`mobs`、`projectiles`、
`fields`、`drops`、`gathered`、`tick`、`ackSeq` 是**无条件解引用 / 遍历**的：
- 缺 `self` → `netToState(mine, undefined)` 当场 TypeError；
- 缺 `mobs` → `Interpolator.sample` 里 `items.map` 崩；
- 缺 `evs` 的 `events` → 场景的 `for (const ev of m.evs)` 崩；
- `players` 里混进 `null` → 场景的 `m.players.find(p => p.id ...)` 崩
  （连接层自己的 `some` 判空项，却把原数组交了上去）。
崩在 WS 消息回调里之后，连接还活着、画面永远停在那儿。

**依据**：`tests/connection.test.ts` 已有「JSON null」「缺 players 数组的
snapshot」「players 混空项」三条用例，但只验连接层不抛，没验场景那一侧。

**改动**（`client/net/Connection.ts`）：
- 新增 `isRecord` / `isFiniteNumber` 两个小守卫。
- `snapshot` 分支：`self` 必须是非 null 对象；五个实体数组与 `gathered`
  必须是数组；`tick` / `ackSeq` 必须是有限数；`players` 过滤掉非对象项后
  再上交（`{ ...msg, players }`）。
- `events` 分支：`evs` 必须是数组才上交。

**红**：`npx vitest run --maxWorkers=1 tests/connection.test.ts`
→ 1 file failed，6 failed | 50 passed (56)。
**绿**：同命令（含 connMask）→ 2 files passed，69 tests passed。
**提交**：`dd2f9df fix(net): 快照与事件消息补全形状校验——缺字段的畸形消息不再崩场景`

---

## 第 3 轮：maxGapMs 只记两条服务器消息之间的间隔（产品修复）

**问题**：`maxGapMs` 的注释写明是「两条服务器消息之间的最大间隔」，但
`onMessage` 每次都拿 `now - lastMsgAt` 去更新它，而 `lastMsgAt` 在建连 /
`onOpen` 时也被重置。于是**建连成功到第一条消息之间的握手与回包耗时**被
当成消息间隔记了进去。一次慢握手（或页面刚加载在主线程烤贴图）就能让这个数
虚高到秒级，而 `scripts/reconnect-check.mjs` 正是用它复核 `MSG_IDLE_MS`，
会误判。

**依据**：`client/net/Connection.ts` 的 `maxGapMs` / `lastMsgAt` /
`onMessage`；`idleWatch.ts` 的注释里记着「页面刚加载那一秒量到过 1168ms」。

**改动**：新增 `private seenMsg`，`dial()` 里重置为 false；`onMessage`
只在 `seenMsg` 为 true 时计算间隔，随后置 true。`lastMsgAt` 的闲置期限语义
不变。

**红**：`npx vitest run --maxWorkers=1 tests/connection.test.ts`
→ 1 file failed，2 failed | 56 passed (58)。
**绿**：同命令（含 connMask）→ 2 files passed，71 tests passed。
**提交**：`e35f1d0 fix(net): maxGapMs 只记两条服务器消息之间的间隔——握手与回包不算`

---

## 第 4 轮：页面冻结前后的退避与失活（审计/测试强化，未修复产品代码）

**依据**：`DEFERRED.md` 明确写着「`client/net/Connection.ts` 的重连退避只有
行为测试，没有对『页面隐藏很久后回来』的时钟跳变做专门断言」。

**改动**：只加测试，不动产品代码。`tests/connection.test.ts` 新增 4 条：
- 退避计时器跨过 60s 页面冻结只响一次，解冻时补上，不会重复建连；
- 逐条退避在冻结驱动下序列不变（每次还是同一个延迟），最终照样终止；
- 终止后隔着 120s 长冻结再手动重试，次数从头算、`resumed` 为 true；
- 握手途中（first）页面被冻住，回来后等首帧的期限照样算得出来。

**结果**：`npx vitest run --maxWorkers=1 tests/connection.test.ts`
→ 1 file passed，62 tests passed（全部为既有行为的回归确认，无 RED）。
**提交**：`d7b9e00 test(net): 补页面冻结前后的退避与失活审计——时钟跳变路径不再只靠行为测试`

---

## 第 5 轮：ConnMask 的 DOM 装配（审计/测试强化，未修复产品代码）

**依据**：`tests/connMask.test.ts` 只钉住纯函数 `maskView`，文件头自己写着
「DOM 那一半（怎么摆、怎么写进去）由 scripts/reconnect-check.mjs 在真浏览器里验」。

**改动**：只加测试，不动产品代码。新增 `tests/connMaskDom.test.ts`，用一个
最小假 DOM（`createElement` / `append` / `remove` / `addEventListener` /
`style.cssText` 解析）钉住：
- 构造时挂到 `body` 上、默认 `display:none`，两颗手动按钮都在；
- 在线藏着；重连时写标题/详情、藏起手动按钮；
- 终止时给手动入口，回到在线整块收起来；
- 点「重试」/「返回入场页」调到各自 hook；
- `destroy()` 把整块从 `body` 上摘掉。

**结果**：`npx vitest run --maxWorkers=1 tests/connMaskDom.test.ts`
→ 1 file passed，5 tests passed。
**提交**：`0dca7c3 test(ui): 补 ConnMask 的 DOM 装配审计——显示隐藏、手动入口与 destroy 不再只靠浏览器脚本`

---

## 最终验证

- 定向测试：`npx vitest run --maxWorkers=1 tests/connection.test.ts tests/connMask.test.ts tests/connMaskDom.test.ts tests/connectionWatch.test.ts`
  → **4 files / 94 tests passed**。
- `npm run typecheck`（`tsc --noEmit`）→ **无输出，通过**。
- `git diff --check` → **干净**。

## 变更文件

| 文件 | 性质 |
|---|---|
| `client/net/Connection.ts` | 产品修复（第 1、2、3 轮） |
| `client/ui/connMask.ts` | 产品修复（第 1 轮） |
| `tests/connection.test.ts` | 测试（第 1、2、3、4 轮） |
| `tests/connMask.test.ts` | 测试（第 1 轮） |
| `tests/connMaskDom.test.ts` | 新增测试（第 5 轮） |
| `docs/iterations/2026-11-10/subtask-w2-t1.md` | 本日志 |

## 本地提交

| 轮 | SHA | 说明 |
|---|---|---|
| 1 | `3894b25` | `fix(net): 手动重试的一轮不再被当成首次入场——重连途中遮罩不闪没` |
| 2 | `dd2f9df` | `fix(net): 快照与事件消息补全形状校验——缺字段的畸形消息不再崩场景` |
| 3 | `e35f1d0` | `fix(net): maxGapMs 只记两条服务器消息之间的间隔——握手与回包不算` |
| 4 | `d7b9e00` | `test(net): 补页面冻结前后的退避与失活审计——时钟跳变路径不再只靠行为测试` |
| 5 | `0dca7c3` | `test(ui): 补 ConnMask 的 DOM 装配审计——显示隐藏、手动入口与 destroy 不再只靠浏览器脚本` |

## 遗留风险

- 第 2 轮的快照校验现在会拒收缺 `self` / 缺数组 / `tick`、`ackSeq` 非有限数的
  快照。服务端当前总是发全字段，线上行为不变；但以后协议加可选字段时，
  这份校验要跟着更新，否则合法的新快照会被静默丢弃。
- `players` 过滤会让 `onSnapshot` 收到一个浅拷贝而不是原对象。`GameScene`
  不依赖对象身份，但下游若有人开始缓存原引用就要注意。
- `maxGapMs` 仍然会把「页面冻结期间消息排队」的那一段算成消息间隔（处理
  间隔 ≠ 网络间隔）。要彻底分开需要到达时刻与处理时刻两套时间戳，本轮没做。
- 第 4、5 轮是审计/测试强化，未改产品代码；对应的行为在当前实现下是正确的。
