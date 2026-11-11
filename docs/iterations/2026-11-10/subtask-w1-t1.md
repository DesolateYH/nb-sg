# W1-T1 连接、协议与类型

基线分支：`iterate/2026-11-06-20x3`。工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w1`。
文件所有权：`server/net.ts`、`server/infrastructure/{attemptLimiter,clientAddress,connectionWatch}.ts`、
`shared/protocol.ts`、`shared/types.ts`，以及本任务测试。

---

## 第 1 轮：AttemptLimiter 被时钟回拨毒死

**审计与调用依据**

`AttemptLimiter.take` 用 `b.tokens + ((t - b.at) / 1000) * perSec` 回充，其中 `t = Date.now()`。
`Date.now()` 会被 NTP 校时、虚拟机从挂起中恢复往回拨。回拨时 `t - b.at` 是负数，
`Math.min(burst, tokens + 负数)` 会把 `tokens` 直接写成负数（`min` 的上界夹不住下界），
之后每条连接都要等 `|tokens| / perSec` 秒才回得来得令牌 —— 一个正常出口地址被自己限流。

**回归（先红）**

在 `tests/attemptLimiter.test.ts` 增加「AttemptLimiter 对时钟回拨的健壮性」三条：
回拨 100 秒后仍按正常速率回充、回拨前攒下的令牌不被清零、prune 不误删没回满的桶。

- 红：`npx vitest run --maxWorkers=1 tests/attemptLimiter.test.ts`
  → 退出 1，`3 failed | 10 passed (13)`。第一条实际在回拨 100 秒后 `take` 仍返回 false，
  要再等 100 秒才回充；第二条回拨把 tokens 吃成负数，桶里原有的 1 个令牌取不出来；
  第三条回拨后 `prune` 的参考时刻没有对齐，回充被推迟。

**最小修复**

`server/infrastructure/attemptLimiter.ts` 的 `take`：把经过时间夹到非负
（`const dt = Math.max(0, t - b.at)`），再回充并推进 `at`。`prune` 保持只读，
负的 `dt` 只会让桶看起来更不满，不会被误删，加一行注释说明同向即可。

- 绿：`npx vitest run --maxWorkers=1 tests/attemptLimiter.test.ts tests/net.connectionLimits.test.ts`
  → 退出 0，`2 passed (2)`、`25 passed (25)`。

**改动文件**：`server/infrastructure/attemptLimiter.ts`、`tests/attemptLimiter.test.ts`

---

## 第 2 轮：聊天消息里的双向方向控制字符

**审计与调用依据**

`shared/protocol.ts` 的 `sanitizeChat` 只清洗 C0/C1 控制字符（`\u0000-\u001f\u007f`）。
它没有处理 Unicode 双向文本的方向控制字符：U+202E（RTL OVERRIDE）、U+202A-202D、
U+2066-2069（隔离）、U+200E/U+200F（LRM/RLM）、U+061C（ALM）。这些字符不改写内容，
只改写**显示顺序** —— 一条聊天消息用 U+202E 就能把后半段倒过来画，读起来像另一句话。
聊天框由 `GameScene.showBubble` 用 Phaser Text 直接绘制、不经过 HTML 转义路径，
所以这些字符照样生效。协议层是唯一能看到原始文本的地方。

**回归（先红）**

`tests/protocol.test.ts` 的 `sanitizeChat` 增加一条：`abc\u202Edef` 应得 `abcdef`，
隔离符、LRM/RLM、ALM 一并剥掉，合法文本不受影响。

- 红：`npx vitest run --maxWorkers=1 tests/protocol.test.ts`
  → 退出 1，`1 failed | 29 passed (30)`，实际返回 `abc\u202edef`。

**最小修复**

`shared/protocol.ts` 增加 `BIDI_RE`，在 `sanitizeChat` 里先剥掉方向控制字符再走原有
控制字符/空白/截断流程。不剥 ZWNJ/ZWJ（200C/200D）—— 波斯语、阿拉伯语和部分印度文字
靠它们组词。

- 绿：`npx vitest run --maxWorkers=1 tests/protocol.test.ts tests/net.messageSize.test.ts tests/net.versionHandshake.test.ts`
  → 退出 0，`3 passed (3)`、`39 passed (39)`。

**改动文件**：`shared/protocol.ts`、`tests/protocol.test.ts`

---

## 第 3 轮：死人能发起和接受组队邀请

**审计与调用依据**

`server/net.ts` 的 `handlePartyInvite` 只判 `!from || !target || fromId === targetId`，
`handlePartyAccept` 只判 `!me || !host || room.inParty(playerId)`。两处都没有看 `dead`，
而同一文件里的 `handleDuelRequest` / `handleDuelAccept` 明确挡死人。结果是一个刚死、
正在 3 秒复活倒计时里的人可以邀请别人（对面收到一条来自尸体的通知），也可以接受
别人的邀请直接入队。组内社交与决斗对「能不能发起」的判据应当一致。

**回归（先红）**

`tests/party.test.ts` 的「组队」增加三条：死人邀请不登记、不能邀请躺在地上的目标、
死人接受不入队且**邀请不被消费**（复活后还能接受同一封）。

- 红：`npx vitest run --maxWorkers=1 tests/party.test.ts`
  → 退出 1，`3 failed | 26 passed (29)`：三条实际都入了队 / 登记了邀请。

**最小修复**

`handlePartyInvite` 的守卫加上 `from.dead || target.dead`（与 `handleDuelRequest` 同形）。
`handlePartyAccept` 把 `room.invites.delete` 挪到守卫之后，并加上 `me.dead`：
死了的接受不成立也不消费邀请，三秒后复活还能接受同一封。

- 绿：`npx vitest run --maxWorkers=1 tests/party.test.ts tests/socialIteration.test.ts tests/socialDuelEndIteration.test.ts`
  → 退出 0，`3 passed (3)`、`41 passed (41)`。

**改动文件**：`server/net.ts`、`tests/party.test.ts`

---

## 第 4 轮：ConnectionWatch 重复登记清掉已入场状态

**审计与调用依据**

`ConnectionWatch.add` 无条件 `entries.set(ws, {...})`。同一条 socket 再登记一次，
新条目把 `joined`、`killAt`、`overSince`、`lastPingAt/lastPongAt` 全部清零，
回调也换成新的。于是一条**已经入场、正在玩**的连接会被重新按「刚连上来」算：
入场期限（默认 10 秒）到点后收到 `NOT_JOINED` 并被关掉。

当前 `attachConnection` 对每条 ws 只调一次 `add`，所以线上走不到；但 `add` 是这个
类的公开入口，「登记一条连接的生命周期」不该因为重复调用就把已确认的状态抹掉。
这一轮把它改成幂等：已存在时只更新回调。

**回归（先红）**

`tests/connectionWatch.test.ts` 的「计时表本身」增加两条：
`markJoined` 之后再 `add` 一次，过入场期限（未到的失活期限）扫描不应回 `join`、
不应关连接；重复登记后回调应换成最后一次的。

- 红：`npx vitest run --maxWorkers=1 tests/connectionWatch.test.ts`
  → 退出 1，`1 failed | 15 passed (16)`，实际 `reasons = ['join']`（已入场的连接被回收）。

**最小修复**

`ConnectionWatch.add`：命中已存在的条目时只更新 `hooks` 并返回，不再重建条目。

- 绿：`npx vitest run --maxWorkers=1 tests/connectionWatch.test.ts tests/net.slowConnection.test.ts tests/net.attachConnection.test.ts`
  → 退出 0，`3 passed (3)`、`28 passed (28)`。

**改动文件**：`server/infrastructure/connectionWatch.ts`、`tests/connectionWatch.test.ts`

---

## 第 5 轮：连接、协议与类型场景回归审计

**标记：审计 / 测试强化，未修复产品代码。**

**审计与调用依据**

前四轮修完之后，把这次审计里逐条确认过、但现有用例没有钉住的行为固化成回归，
免得之后任何一轮改动这些边界时悄悄漂掉：

1. `shared/protocol.ts`：20 种 `ClientMsg` 各自的合法样例与关键字段非法样例
   （昵称、职业、seq、文本、dropId、slot、count、部位、悬赏/驿站/采集/配方 id、
   邀请 id 长度），加上 `join.ver` 只认正整数、`input` 条数 60/61 边界。
2. `server/infrastructure/clientAddress.ts`：X-Forwarded-For 空段过滤、
   最后一段 IPv4-mapped 规整、X-Real-IP 空串退回 XFF、`::ffff` 大小写。
3. `server/infrastructure/connectionWatch.ts`：对没登记过的 socket 调
   `markAlive` / `markJoined` / `drop` 是 no-op。
4. `server/net.ts`：输入配额只放行 `allowed` 条并相应扣减、命令配额不够时只把
   `cmd` 抹成 null 而子步一条不丢、同一批重复 seq 只生效一次。

**结果**

- 新增 `tests/net.protocolTypeAudit.test.ts`，共 48 条用例。
- 首次即绿（审计轮不制造失败）：`npx vitest run --maxWorkers=1 tests/net.protocolTypeAudit.test.ts`
  → 退出 0，`1 passed (1)`、`48 passed (48)`。
- 这些断言全部对着现有实现写成，任何一条被未来的改动破坏都会立刻炸出来。

**改动文件**：`tests/net.protocolTypeAudit.test.ts`

---

## 汇总

### 5 轮执行情况

| 轮次 | 结果 | 产品代码 | 本地 commit |
| --- | --- | --- | --- |
| 1 | 修复：时钟回拨把令牌桶毒成负数 | `server/infrastructure/attemptLimiter.ts` | `1c32d7d` |
| 2 | 修复：聊天消息保留双向方向控制字符，显示顺序可被改写 | `shared/protocol.ts` | `63cd5d6` |
| 3 | 修复：死人能发起/接受组队邀请 | `server/net.ts` | `c2beaab` |
| 4 | 修复（防御）：重复登记同一条连接清掉已入场状态 | `server/infrastructure/connectionWatch.ts` | `a6c6ed6` |
| 5 | 审计 / 测试强化，未修复产品代码 | 无 | `1923444` |

4 轮含产品代码修复，1 轮为纯审计 / 测试强化。

### 变更文件

产品代码：
- `server/infrastructure/attemptLimiter.ts`
- `server/infrastructure/connectionWatch.ts`
- `server/net.ts`
- `shared/protocol.ts`

测试：
- `tests/attemptLimiter.test.ts`
- `tests/protocol.test.ts`
- `tests/party.test.ts`
- `tests/connectionWatch.test.ts`
- `tests/net.protocolTypeAudit.test.ts`（新增）

文档：
- `docs/iterations/2026-11-10/subtask-w1-t1.md`（本日志）

### 最终验证

- 定向测试：`npx vitest run --maxWorkers=1 tests/attemptLimiter.test.ts tests/clientAddress.test.ts tests/connectionWatch.test.ts tests/protocol.test.ts tests/net.attachConnection.test.ts tests/net.connectionLimits.test.ts tests/net.slowConnection.test.ts tests/net.messageSize.test.ts tests/net.versionHandshake.test.ts tests/net.versionMismatch.test.ts tests/net.duplicateToken.test.ts tests/net.protocolTypeAudit.test.ts tests/party.test.ts tests/socialIteration.test.ts tests/socialDuelEndIteration.test.ts tests/server.join.test.ts tests/server.connection.test.ts tests/profileRestore.test.ts tests/saveOnDisconnect.test.ts`
  → 退出 0，`19 passed (19)`、`248 passed (248)`。
- `npm run typecheck` → 退出 0。
- `git diff --check` → 无输出。
- 工作区干净，5 笔提交都在本 worktree 本地。

### 遗留风险

- **`CLOSE_SERVER_CLOSING = 4001` 服务端从不发送**：`shared/protocol.ts` 定义了它，
  客户端 `client/net/Connection.ts` 也检查它，但停机流程（`server/index.ts`）走的是
  `terminate()`，不发关闭帧，那个分支是死的。修它要动 `server/index.ts`，不在本任务
  所有权内，留给协调会话决定。
- **`clientAddress` 整段信任 `X-Real-IP`**：部署配置（`deploy/market.conf`）用
  `proxy_set_header X-Real-IP $remote_addr` 覆盖，所以客户端写它不生效；若哪天换成
  透传这个头的代理，可信代理这道防线就整段失效。属于部署层约束，本轮未改。
- **`clientAddress` 不 lowercase IPv6 十六进制位**：`TRUSTED_PROXIES` 里写成大写
  的 IPv6 会匹配不上（Node 报出来的是小写），结果是「配了等于没配」。影响小，未改。
- **第 4 轮是防御性修复**：当前 `attachConnection` 对每条 ws 只调一次 `add`，
  重复登记走不到；这一轮把它变成幂等，避免以后新增调用点时踩坑。
- **全量测试、构建与真实浏览器验证**由协调会话集中执行；本轮只跑定向用例。
