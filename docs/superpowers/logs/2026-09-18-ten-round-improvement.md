# 十轮改造实施记录

- 日期：2026-09-18 起
- 方案：[2026-09-18-ten-round-improvement-design.md](../specs/2026-09-18-ten-round-improvement-design.md)
- 代码基线：`master@accfe0c`（与方案第 5 行记的基线一致）
- 本记录只写**已经跑过**的验证与其结果。计划中未执行的项单独列在「未完成或未验证」里。

## 代码基线核验（改造前）

| 检查 | 命令 | 结果 |
|---|---|---|
| 单测 | `npm test -- --reporter=dot` | 90 个测试文件、1,293 条测试通过 |
| 类型 | `npm run typecheck` | 见下方各轮记录 |
| 构建 | `npm run build` | 见下方各轮记录 |

方案第 2.1 节复现的四处问题在当前代码里逐条核对过，与方案描述一致：

| 方案指出的问题 | 当前代码 | 核对结论 |
|---|---|---|
| 重登遗漏 `visited`，并先按未穿装备的生命上限截断生命 | `server/net.ts` 的 join 分支既没有 `p.visited = saved.visited`，也在恢复装备**之前**先用 `maxHpFor(cls, level)` 夹过一次 `hp` | 一致 |
| 保存失败被捕获，但批量保存后无条件清空待保存集合 | `server/room.ts` 的 `flushPlayer` catch 住异常不上报；`server/loop.ts` 的 `flushDirty` 无条件 `room.dirty.clear()` | 一致 |
| 单体治疗按距离选人且包含施法者 | `server/combatResolve.ts` 的 `applyAllyHeal` / `applyAllyBuff` 遍历全房间玩家取最近，满血施法者永远选中自己 | 一致 |
| 直接启动入口没有注册进程信号处理 | `server/index.ts` 只在 `invokedDirectly` 分支里 `startServer(...)`，没有 `SIGTERM` / `SIGINT` 监听 | 一致 |

## 环境

- Node 26.7.0（`/opt/homebrew/bin`）、npm 11.19.0
- 浏览器验证用 Playwright 缓存里的 Chromium（`~/Library/Caches/ms-playwright/chromium-1234`），由 `scripts/lib/chromium.mjs` 定位
- 未访问线上服务，未读写线上存档；所有存档测试用临时数据库

### 两个从部署配置查到的、后面要引用的事实

1. **停机宽限期**：`deploy/docker-compose.yml` 没有设 `stop_grace_period`，所以
   `docker compose stop` 用的是 Docker 的默认值 **10 秒** —— 容器收到 `SIGTERM`
   之后只有这 10 秒可用，超时就是 `SIGKILL`。第 1 轮的保存重试截止时间必须压在
   它之内并留出关连接与关库的余量。
2. **前置代理**：线上是 `market` 站的 nginx 反代 `/sg/`（见 `deploy/market.conf`），
   它设了 `X-Real-IP` 与 `X-Forwarded-For`。第 2 轮「按可信来源地址限制建连频率」
   只能信任这一个已配置的代理，不能直接信任请求头。

---

## 第 1 轮：存档与重登可靠性

对应方案第 4 节「第 1 轮」的五条设计，以及第 5 节表格第 1 行（不加列、不改网络契约）。

### 变更

| 方案第 1 轮的设计条目 | 实际做法 | 落点 |
|---|---|---|
| 1. 统一恢复顺序 | 新增纯函数 `restoreProfile`：恢复等级 / 装备 / 背包 / 悬赏 / 战绩 / **探索进度** → 用含装备加成的 `maxHpFor` 算上限 → 夹取存档的血 → 血 ≤ 0 回满。`SavedProfile` 类型从 `server/persistence.ts` 搬到领域层，原模块转导出 | `shared/domain/player/profile.ts`、`server/net.ts` 的 join 分支 |
| 2. 保存协调返回明确成功或失败 | `flush()` 返回 `{ ok, saved, pending }`，**逐条**按成败决定清不清；失败的留到下个周期。失败日志带原因与待保存数量，不含角色凭据 | `server/application/saveCoordinator.ts`、`server/loop.ts` |
| 3. 断线先结束切磋、清理队伍，再深复制存档 | `removePlayer` 改为 `endDuel` → `leaveParty` → `retire`（深复制、按凭据挂成离线待保存）→ 移出房间 | `server/room.ts` |
| 4. 同凭据立即重登优先恢复未保存的快照 | `recover(token)` 优先返回离线待保存那一份并**把它摘走**，join 随后 `markDirty` 把它转交在线保存协调；旧快照因此不可能在新进度之后写回 | `server/application/saveCoordinator.ts`、`server/net.ts` |
| 5. 幂等停机流程 | `close()` 缓存同一个 Promise；流程为「摘掉 connection 监听并暂停收包 → 停 tick → 逐个 `removePlayer` 收档 → 截止时间内反复 `flush()` → 摘掉仓储 → 关连接与库」。直接启动时注册 `SIGTERM` / `SIGINT`，按结果决定退出码 | `server/index.ts` |

分层：纯规则在 `shared/domain/player/profile.ts`（只 import 其它 shared 模块）；仓储接口
`ProfileRepository` 在 `server/domain/profileRepository.ts`（无 SQL）；保存协调这个用例在
`server/application/saveCoordinator.ts`（依赖接口而非 `Store`）；`Store` 保持 SQLite 适配职责
并实现该接口。`Room.markDirty` 签名保留并转发，所以 `server/combatResolve.ts` 的四处调用点未改。

### 集成时发现并修掉的一处缺陷（主 agent 复核出来的，不在子任务报告里）

停机流程原来是「先逐个 `removePlayer`（每个人立刻写一次库）→ 再定截止时间 → 再 `flush()`」，
而 `flush()` 自己不看时间。`Store.save` 是**同步**调用，库被别的写者占着时一条要等满
SQLite 的 busy 超时。三个实测数字把后果说清楚了：

- `better-sqlite3` 的默认 `busy_timeout` = **5000ms**（`db.pragma('busy_timeout')` 读出来的）
- 健康时一条 upsert **0.0095ms**，满房 20 条一轮 **1.02ms**（存档 JSON 636 字节）
- 部署那边的宽限期是 **10 秒**（`deploy/docker-compose.yml` 未设 `stop_grace_period`，走 Compose 默认值）

20 人 × 5 秒 × 两遍 = 200 秒，远超 10 秒宽限期 —— 进程被 `SIGKILL`，
待保存的一条都写不上，正是这一轮要防的事故。三处改动：

1. `SaveCoordinator.beginShutdown()`：停机后 `retire` 只收档不写库，写库统一交给带截止时间的重试循环。
2. `flush({ budgetMs })`：一轮花超预算就停下，剩下的留到下一轮。停机按「到期限还剩多久」给预算，
   周期保存给 500ms（落盘周期 10 秒的 5%；健康时一轮 1ms，平时碰不到）。
3. `Store` 显式把 `busy_timeout` 调到 **200ms**。依据是上面量出的 0.0095ms —— 200ms 是它的两万倍，
   足够骑过一次外部短事务（备份、手动 sqlite3 查一下），而默认的 5000ms 只会让 20Hz 的 tick
   整段卡住；写失败现在也不再等于数据丢了。

回归测试 `tests/serverShutdown.test.ts` 的「库被占住时整个停机仍压在截止时间附近」钉住这一条：
四个在线玩家 + 每条 save 同步卡 300ms + 截止时间 400ms。**退回缺陷版本时它确实失败**
（`expected 2400 to be less than 1200`，正好是 4 × 300 × 两遍），修好后 < 1200ms 且如实报出未落盘条数。

### 实际执行的验证

```
npm test            → Test Files 97 passed (97) / Tests 1475 passed (1475)
npm run typecheck   → 通过（无输出）
npm run build       → ✓ built in 464ms
npx tsx scripts/smoke-save.mjs        → 全部通过（exit 0）
npx tsx scripts/smoke-shutdown.mjs    → 全部通过（exit 0）
npx tsx scripts/smoke-equip.mjs       → 全部通过（exit 0）
npx tsx scripts/smoke-reconnect.mjs   → 全部通过（exit 0）
```

逐条对应方案「第 1 轮 · 验收」：

- **完整往返**：`smoke-save.mjs` 新增段落实测「3 级剑侍穿布甲满血 190（不穿是 160）」「重登仍是
  满血 190」「受伤的角色重登带着伤 77/190」，以及驿站 `cun,xigu2`、悬赏 `killed:2`、战绩四项。
  190/190 与受伤两种情形分别验证，不只看 `maxHp`。
- **失败后仍重试**：`tests/saveCoordinator.test.ts`「一次失败之后，即使没有新操作，下一个周期仍然再试」。
- **断线保存失败后立即重登不回退**：`tests/saveOnDisconnect.test.ts` 三条（不回退、转交新连接、旧快照不写回）。
- **切磋中断线存的是结束切磋后的生命**：`tests/saveOnDisconnect.test.ts`「存下来的是结束切磋之后的血」。
- **真实子进程 `SIGTERM`**：`scripts/smoke-shutdown.mjs` 用 `spawn` 起真正的入口
  （`npx tsx server/index.ts` + `PORT` / `DB_PATH`），全程只走公开协议造出待保存状态
  （join → `moveTo` 走到悬赏木牌 → `bountyTake`），然后发信号、检查退出码、重起进程、同 token 重登断言。
  同进程 `close()` 没有替代这一条。
- **重复关闭无二次关库错误**、**持续失败以非零退出码停机**、**日志不含角色凭据**：
  `smoke-shutdown.mjs` 与 `tests/serverShutdown.test.ts` 各有断言；非零退出码那条的故障是真的
  （另开连接 `BEGIN EXCLUSIVE` 占住写锁）。

存档安全：测试用 `:memory:` 或 `mkdtempSync` 临时目录，脚本用 `/tmp` 并清掉 `-wal` / `-shm`；
仓库根 `sg.db` 无 git diff。未访问线上。

### 数值选择的依据

| 数 | 取值 | 依据 |
|---|---|---|
| 停机保存截止时间 | 7000ms（`SAVE_DEADLINE_MS` 可配） | 部署宽限期 10 秒（Compose 默认），留出关连接与关库的余量 |
| 周期保存单轮预算 | 500ms | 落盘周期 10 秒的 5%；健康时一轮实测 1.02ms，平时不触发 |
| SQLite busy 超时 | 200ms | 一条 upsert 实测 0.0095ms，200ms 是两万倍余量；默认 5000ms 会让 tick 整段卡住 |
| 离线待保存上限 | 200 条（`OFFLINE_PENDING_MAX` 可配） | 一条存档 JSON 实测 636 字节，200 条 ≈ 200KB；必须大于 `ROOM_CAPACITY`，因为到上限后拒的是新入场，在线 20 人还要能各占一条退场 |

### 方案偏离

- 离线待保存到上限时**一律**拒绝入场，包括「自己那条记录正躺在待保存表里」的重登者。
  方案写的是「拒绝新入场」，放重登者进来其实会让表少一条；选一律拒绝是因为库不可写时保守更安全。
- 没有新造错误码，离线待保存满复用已有的 `INTERNAL_ERROR`。它是服务器侧临时故障，
  与第 2 轮「允许有限重试」的分类一致。

### 未完成或未验证

- 未做浏览器实玩与真机验证 —— 本轮不含表现层，方案也未要求。
- 未承诺 `SIGKILL` / 断电 / 磁盘永久故障零丢失，与方案边界一致。
- `README.md` 的冒烟脚本清单尚未补上 `smoke-shutdown.mjs`，留到第 10 轮整理文档时一起改。

---

## 第 2 轮：连接与重连体验

对应方案第 4 节「第 2 轮」那张状态表、设计五条、协议兼容两段，以及第 5 节表格第 2 行。
分两半做：服务端（`server/net.ts`、`server/infrastructure/**`）与客户端（`client/net/**`、遮罩）。
协议契约由主 agent 先写进 `shared/protocol.ts`，两边都只读。

### 协议契约（新增，向后兼容）

| 新增 | 说明 |
|---|---|
| `PROTOCOL_VERSION = 2`、`MIN_CLIENT_VERSION = 1` | `join.ver` 缺省视为 1；`welcome.ver` 回服务端版本。**这一轮 `MIN_CLIENT_VERSION = 1`，不踢任何正在玩的人** |
| `ErrorCode` 联合类型 + `errorRetry(code)` | 重试分类的唯一出处，客户端不另写一份码表 |
| `CLOSE_SERVER_CLOSING = 4001` | 区分「服务器重启」与「这个客户端被拒了」 |

`join.ver` 不合法时**当作没带**而不是拒掉整条 join —— 与已有的 `cast.targetId` 同一个态度。

### 客户端状态机

`ConnPhase = dial | welcome | first | online | retry | stopped`，与方案那张表六行一一对应。三处关键修正：

1. **重试次数只在收到首帧之后才清零。** 原来是 socket 一 `open` 就 `attempt = 0`，于是「握手成功但入场失败」是一个无限循环 —— 每次都连得上、每次都被拒、每次都把计数清掉。
2. **每次建连与拆连都递增代次标识**，`open` / `message` / `close` 回调与两个定时器都先比对自己那一代。原来一条旧 socket 迟到的 `close` 会把刚建好的新连接一起拆掉。
3. **失活按「多久没收到服务器消息」判**，并带一条「这一轮检查自己迟到太多就不判、计时重来」——后台标签页的定时器会被节流，没有这一条会把正常玩家判死。

重连期间显示遮罩、保留最后画面，战斗 / 交易 / 物品操作全部落空；恢复后用服务端首帧，
**不补发断线期间攒下的操作**。

### 服务端

新增 `server/infrastructure/` 三个模块：`clientAddress.ts`（可信来源地址解析）、
`attemptLimiter.ts`（令牌桶）、`connectionWatch.ts`（入场期限 / 失活 / 慢连接，挂在**独立于游戏 tick**
的 1 秒扫描定时器上）。该定时器在第 1 轮的停机流程里一并清掉 —— 这条单独验过（注释掉那一行后
子进程挂死 exit 124，加回去 exit 0）。

**可信来源地址默认谁都不信**（= 用直连地址）；只有直连地址落在 `TRUSTED_PROXIES` 清单里才读
`X-Real-IP` / `X-Forwarded-For`，且 XFF 取**最后一段**（前面几段是客户端自己写的）。
否则任何人伪造一个头就能绕过限流、或顶掉别人的配额。

### 数值：全部先测后定

方案明写「本方案不填写未经验证的毫秒数或字节数」。测量脚本 `scripts/measure-connection.mjs`
与 `scripts/measure-msg-gap.mjs`，实测值与取值依据如下（完整依据写在常量注释里）：

| 数 | 取值 | 实测依据 |
|---|---|---|
| `MAX_CLIENT_MSG_BYTES` | 16 KiB | 构造出的**最大合法消息** 10,944 字节（60 条满子步、每条 cast 带 targetId）的 1.5 倍 |
| `WS_MAX_PAYLOAD_BYTES` | 32 KiB | 应用层上限的两倍，中间留给「回得出一句可读的 `BAD_MESSAGE`」；ws 默认 100MB，机器只剩 800MB |
| `SEND_BUFFER_MAX_BYTES` | 64 KiB | 健康连接 `bufferedAmount` 峰值实测 12,307 字节（9,600 个样本）的 5.3 倍；也约等于这条连接自己 6 秒的快照量 |
| `SLOW_CONNECTION_GRACE_MS` | 3000 | 1 秒一扫，要连着三次超限才算「持续」；单次超限只是撞上一批没压完的快照（p95 8.6KB） |
| `PING_INTERVAL_MS` / `PONG_TIMEOUT_MS` | 10s / 30s | 排队延迟上界 64KiB ÷ 线上 78 KB/s ≈ 0.9 秒，远小于 30 秒；取宽是因为进程被系统挂起时量不出来 |
| `JOIN_DEADLINE_MS` | 10s | join 实测 161 字节且在 `open` 回调里立刻发；挡的是「连上不说话」——每条连接约 300KB deflate 滑动窗口 |
| `CONNECT_BURST` / `CONNECT_PER_SEC` | 40 / 2 | 40 = 房间上限 20 人的两倍。**不误伤有测试钉**：同一来源地址 20 人依次入场 20/20，整体重连一轮仍全过 |
| `JOIN_ATTEMPT_BURST` / `JOIN_ATTEMPT_PER_SEC` | 10 / 0.2 | 客户端整条退避序列最坏 6 次 / 31 秒，10 个够两轮 |
| 客户端 `MSG_IDLE_MS` | 8000ms | 两条服务器消息间隔实测 p50 50.9ms、p99 63.7~79.7ms、最大 401.8ms；真浏览器里三次运行最大 386/478/489ms。8000 是最坏值的 16 倍 |
| 客户端 `IDLE_LATE_MS` | 1500ms | 前台 1 秒定时器最大迟到实测 6.2 / 181.3 / 201.6ms，取 7 倍 |

### 实际执行的验证

```
npm test            → Test Files 108 passed (108) / Tests 1590 passed (1590)
npm run typecheck   → 通过
npm run build       → ✓ built in 456ms
npx tsx scripts/smoke-reconnect.mjs  → 全部通过（原有 5 条未动，追加 11 条）
npx tsx scripts/reconnect-check.mjs  → EXIT=0，44 条断言全 ✓（真浏览器）
npx tsx scripts/guide-check.mjs      → EXIT=0，44 条全 ✓（第 4 轮验收脚本未回归）
npx tsx scripts/browser-check.mjs    → EXIT=0
15 个 smoke-*.mjs 逐个跑            → 见下方「一次未能复现的失败」
```

逐条对应方案「第 2 轮 · 验收」：

- **连续「握手成功但入场失败」最终停止**：假时钟单测（socket 数 = 退避档数 + 1）。
- **无 `welcome`、无首帧、无 pong 均释放资源**：`tests/server.connection.test.ts` 用真 WebSocket 验，
  且半开连接被清掉后同 token 重登不再撞 `ALREADY_JOINED`。
- **旧连接关闭不影响新连接**：迟到的 close / 消息 / 定时器各一条专门用例。
- **主动退出不重连**、**恢复后无重复购买或施法**：真浏览器脚本里买一次（五铢 1000 → 970）、
  断线、点击、恢复后仍是 970，且重连后第一条消息是 `join`，没有补发购买或施法。
- **慢连接不阻塞其他玩家接收快照**：真 WS 用例里被断的同时，另一个人仍收到 ≥8 帧 / 500ms。
- **旧客户端**：不带 `ver` 的 join 仍进得来（有测试）；另有一条把最低版本临时抬到 2，
  证明真抬上去时旧页面收到可读的刷新提示再断开。
- **限流不误伤**：同一来源地址 20 人全部入场；默认配置下伪造 `X-Forwarded-For` 拿不到新配额。

把功能故意改坏一次，确认脚本真的会失败：把 `GameScene.update` 那道闸改成 `if (false)` → `✗ 固定步进的
seq 停住了 —— 106 → 112`；让遮罩恒不显示 → EXIT=1、11 条不成立。

截图（实际看过）：`/tmp/nbsg-mask-desktop-retry.png`（遮罩下竹林、小地图、血条面板、任务追踪条、
断线前开着的商店页全都还在，整屏压暗一档，面板写「连接中断，正在重连 / 第 1 次，最多 5 次」）、
`/tmp/nbsg-mask-desktop-stop.png`（换成原因 + 「重试」「返回入场页」两颗按钮）、
`/tmp/nbsg-mask-touch-stop.png`（390×844，面板没溢出窄屏）。

### 一次未能复现的失败

15 个 smoke 脚本背靠背连跑时，`scripts/smoke-party.mjs` 报过一次「2 项未通过」，
**当时没有捕获到具体是哪两条**。随后单独重跑 5 次、紧接在其他脚本之后跑 1 次、
以及在 6 个并发脚本压着机器时跑 1 次，**共 7 次全部通过**，未能复现。
该脚本用固定的 `settle()` 延时等服务端 tick，怀疑是机器负载下的时序敏感，
但**没有证据**，所以如实记在这里而不是判定为无关。

### 方案偏离与未完成

- **线上 `TRUSTED_PROXIES` 没有配置。** 不配的话所有玩家共用一个建连桶（burst 40 / 2 per sec）。
  按线上实际人数上限（约 9~10 人，受 VPS 上行限制）算：全服同时重连最坏 10 × 6 次 / 31 秒 = 60 次，
  而桶容量是 40 + 2×31 = 102，有余量。不配的原因是 nginx 容器在 `market_default` 上的地址由
  docker 动态分配，要固定下来得改 market 项目的 compose；当前只支持精确地址清单，不支持网段。
- **慢连接的错误码**在真 WS 用例里验不了（被断的那一侧正是读不动的那一侧），拆成两处：
  真 WS 验「真的积压 → 真的被断 → 不挡别人」，假 socket 验「客户端收到的是 `SLOW_CONNECTION`」。
- **断线期间改视口，新露出来的那块要等接回后才重画**（触屏截图下半截发黑）。这是
  「不在线就整帧不动」的直接代价，与「保持最后画面、禁用操作」相抵，没做。
- **跨公网 RTT 与后台标签页的真实恢复行为没有实测**（不访问线上），心跳期限是按排队上界
  与已知约束推的，注释里如实写了这一点。
- 真机未验（属第 9 轮）。失活那条路只在假时钟里验过：真浏览器造不出半开连接。

---

## 第 4 轮：新手引导与任务导航

对应方案第 4 节「第 4 轮」四条，以及第 5 节表格「4～5」那一行、第 7 节「引导是否跨设备同步」。
**协议与服务端零改动** —— 方案要求「状态由 `SelfNet.bounty` 派生，不再保存第二份任务进度」，
现有快照已经够用。

### 变更

| 方案第 4 轮的条目 | 实际做法 |
|---|---|
| 可收起的悬赏追踪条 | 屏幕左上一块 DOM 覆盖层（`#quest`）：名称、进度、「查看位置」、「收起」；够数后按钮变「回木牌交差」。内容由 `trackOf(SelfNet.bounty)` 现算。菜单是另一层 DOM，关掉菜单后追踪条照旧 |
| 新手提示按真实动作推进 | 五步 `move → attack → bag → bounty → claim`。**判据取「已经做到的状态」而不是「按过哪个键」**，所以被服务端拒掉的那一下不算。可跳过，设置页可重看 |
| 地图标记与高亮 | 木牌 / 货郎 / 铁匠三个标记；当前悬赏的目标画成圈（打怪 = 刷新点 + 巡逻半径，采集 = 采集点，够数 = 木牌）。坐标只取自 `MOB_SPAWNS`，地图下方写明「圈出的是竹叶青刷新点与活动区域 —— 不是它现在的位置」 |
| 「目标位置」独立入口 | 纯规则 `shared/domain/targetSpots.ts`（`bountySpots` / `mobSpawnSpots` / `gatherSpots` / `bearingFromVillage`），显示在 `client/ui/targetSpots.ts`。第 5 轮的「材料从哪里来」可直接调 `gatherSpots(itemId)` |

引导记录是**按角色凭据分的 localStorage 偏好**（键名只放凭据的摘要，不抄原文），
不进协议、不占服务器存档；缺字段、坏 JSON、表外步骤 id 全部退化到默认值。
老角色（等级 / 击杀 / 交差任一项动过）第一次在本机进场时整条收起，不强制重走。

`shared/domain/` 两个新模块经核查不含 Phaser / DOM / WebSocket / SQLite 依赖；
四个新客户端模块里 `grep` 不到任何发往服务端的消息（引导与追踪条不产生权威操作）。

### 实际执行的验证

```
npm test / typecheck / build          → 全绿
npx tsx scripts/guide-check.mjs       → EXIT=0，44 条断言全 ✓（真浏览器）
npx tsx scripts/browser-check.mjs     → EXIT=0
```

`guide-check.mjs` 走真实产物 + 真实服务端 + CDP 真实鼠标键盘：新角色看到第一条提示 →
右键点地推到 2/5 → 右键点怪推到 3/5 → F2 开背包推到 4/5 → Esc 关菜单后追踪条仍在 →
接下悬赏报「竹叶青 2 / 5」→ 断言追踪条**不遮挡蓄气条与技能栏**（上下界从 `hudLayout` /
`skillBar` 导入，不手写）→ 点「查看位置」开图并断言画面里真有含「刷新点 / 不是它现在的位置」
的可见文字 → 收起/展开 → 跳过并断言 localStorage → 设置页重看 → 灌经验到 3 级、
删本机记录、真断线重连，断言老角色没被拉回第一条。

把功能故意改坏一次，确认脚本真的会失败：把 `QuestBar.update` 改成永远 `hide()` →
34 条 ✗、EXIT=1；改回后 EXIT=0。

截图逐张看过，**抓出两个真 bug**：全屏地图下方的说明原本跟着地图居中，被右下那排 DOM
任务栏压掉一半（改成靠屏幕左缘）；设置页那一行被同一帧的 `menu.update` 用 `innerHTML`
冲掉（把 `syncQuest` 排到 `menu.update` 之后，并补了一条「菜单重画之后那一行还在」的断言）。
触屏视口（390×844 带安全区、844×390 横屏）各验一张，追踪条与摇杆、技能圈、任务栏均不相交。

### 已知的欠账与未验证

- **设置页那一行是补挂进 `#menu-body` 的**，不是 `Menu.renderSys()` 画的 —— 本轮不允许改
  `Menu.ts`（第 5 轮的文件）。代价是菜单在非帧路径重画后最多晚一帧补回。
  **第 5 轮应把这一行搬进 `renderSys()` 并删掉补挂逻辑。**
- 三个 NPC 没进图例：七项图例在 390 宽竖屏上必然叠字，改由地图下方常驻那一行给名字与方位。
- 极端情况（横屏任务栏换成两行）追踪条顶边会被任务栏压住约 8px。取舍是「盖住任务栏只是难看，
  盖住技能格是按不出招」，实拍 844×390 两者并未相交。
- **未验**：真机触摸（只有浏览器视口 + 触摸事件仿真）、性能、多人同屏下这块 UI 的表现。

---

## 第 8 轮「先测量」：成长基线

方案第 4 节「第 8 轮 · 先测量」要求的记录项已全部跑完，结果在
[2026-09-18-round8-growth-baseline.md](2026-09-18-round8-growth-baseline.md)。
本轮只做测量，**没有改动任何玩法数值**；「再补内容」那一半留在后面做。

新增 `scripts/measure-growth.mjs`（查表：门槛与技能分布）与 `scripts/measure-route.mjs`
（真实 tick + 真实 WS + 真实 SQLite 跑路线）。随机用定种子 LCG，样本数与范围逐格记录。

### 支持后面几轮决策的关键数字

- **装备穿戴门槛最高 12、悬赏接取门槛最高 8、配方门槛只有 12。** 于是 15 / 20 / 25 三个检查点上
  「下一件装备」「下一张悬赏」「下一个配方」三栏全空；六职业的 25 级与唤灵的 20 级共 7 个格子
  完全没有下一目标。这是方案说的「门槛覆盖较短」的直接证据。
- **96 趟路线里死亡合计 0、金创药用掉合计 0、战斗最低血 82%~93%**；守关精英击杀时间中位数
  0.1~2.3 秒。12 级豪杰 / 阴阳士「已学会的伤害技能各放一次」就是 313 / 327，已超过守关精英的 320 血。
- **守关精英的重击在 96 趟里落地 0 次。** 触发条件是每第 4 次出手、红貂攻击间隔 1.1 秒 = 要贴 4.4 秒，
  而最慢的一格 2.3 秒就打完了。**这一条直接约束第 7 轮**：新精英若沿用「第 N 次出手换一招」，
  在这些等级上同样见不到。
- **组队做悬赏是净亏的**：48 趟组队里 17 趟悬赏 0/5、17 趟净五铢为负，每人经验 637 对单人 1315。
  原因是 `countBounty` 只记最后一击者。
- **打造路线两个死结**：残玉需求量最高（残玉浮杖 6、玄石护心镜 4）但单条环线只经过 1 处采集点；
  动物皮只能打怪掉，44 处采集点一处不产，所以赤铁重剑在纯采集路线上造不出来。
- **8 格背包目前不是瓶颈**：96 趟只漏捡 1 件。**这一条约束第 5 轮** —— 方案要求扩容必须有证据，
  当前证据不支持扩容。

### 未验证

实际游玩、精英重击的可躲避性、手感与界面可读性、真实的「满包返程次数」（脚本策略不为背包满回城，
改记「首次满于第几秒」最早 38.1 秒与「漏捡件数」96 趟共 1 件）、3~4 人组队、浏览器 / 真机 / 性能。

---

## 部署

按 `deploy/README.md` 的步骤部署到 http://120.48.178.102/sg/ 。

### 写入前的存档备份（方案第 5 节末段要求）

线上 `sg.db` 主库只有 4KB，而 `sg.db-wal` 有 2.2MB —— **绝大部分存档在 WAL 里**，
所以方案里那句「不能运行中只复制主数据库文件而遗漏 WAL」在这台机器上不是假设。
用 better-sqlite3 的 backup API 做了一致性备份（会把 WAL 并进去），
存到 `/root/nb-sg-backups/backup-20260918-155518.db`，并**验证过可以读回**：
121 行、最高等级 26、能查出最近更新的那条记录。

### 部署时发现并修掉的一处生产缺陷

`docker stop` 之后容器**退出码 1**，日志里只有 `npm error signal SIGTERM`，
**没有**「收到 SIGTERM，开始停机」那两行 —— 也就是说第 1 轮加的整条停机流程
在容器里一次都没跑过。

原因：`Dockerfile` 的 `CMD` 是 `npx tsx server/index.ts`，于是 PID 1 是 npx，
它再起 `sh -c 'tsx' server/index.ts`，node 成了孙子进程。`docker stop` 的 SIGTERM
只发给 PID 1，npx 不往下传。

**这个坑被验收脚本的一点差异盖住了**：`scripts/smoke-shutdown.mjs` 里
spawn 的也是 `npx tsx server/index.ts`，但它把信号发给了整组，所以本地一直报
「全部通过」。改成两边都用 `node --import tsx server/index.ts`（让 node 自己当
PID 1）之后，线上复测：**退出码 0、两行停机日志齐全、124 条存档完整**。

这条记在这里是因为它说明了一件事：**本地的进程级验收脚本不等于容器里的那条路**，
凡是靠信号、PID、入口命令的行为，验收脚本必须和 `Dockerfile` 的 `CMD` 逐字一致。

### 部署后的验证

```
node scripts/verify-deploy.mjs http://120.48.178.102/sg/   → 13 项全部通过
```
覆盖页面可访问、子路径前缀、JS 产物可下载、WS 握手经反代透传、welcome、快照、
输入被应用、ackSeq 推进、怪物刷出、两个客户端互相可见。

另外单独确认：
- **旧存档照常读得出**：部署前 121 行 → 部署后 124 行（多的几条是验证脚本建的测试角色），
  最高等级仍是 26，其中 10 条带有 `visited` 列的数据。
- **握手拿到的是新协议版本**：线上 `welcome.ver = 2`；不带 `ver` 的旧页面仍然进得来。
- **静态产物的 gzip 仍然生效**：1.38MB 的 JS 压到 404,557 字节。

### 部署相关的未完成项

- **`TRUSTED_PROXIES` 没有配**，所以第 2 轮的建连限流按 nginx 容器那一个地址算，
  全服玩家共用一个桶（burst 40 / 2 per sec）。按线上实际人数上限（约 9~10 人）估算有余量，
  但**没有在线上实测过**。要配得先给 nginx 容器固定 IP，那要改 market 项目的 compose。
- 部署后**没有做真人实玩验证**，只跑了脚本。浏览器交互与触屏的验证都是在本机做的。

---

## 本次到此为止

用户指示「做完这轮就结束，然后部署并提交代码」。**第 3、5、6、7、9、10 轮没有开工**，
方案里属于它们的内容一律没有实现。已完成的是第 1、2、4 轮与第 8 轮的「先测量」那一半。
