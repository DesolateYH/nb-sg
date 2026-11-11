# Subtask 05：客户端连接生命周期

范围：`client/net/Connection.ts`、`client/net/idleWatch.ts`、`tests/connection.test.ts` 与本任务新增测试；基线分支 `iterate/2026-11-06-20x3`。不修改部署、生产默认数值、游戏数值，不提交或推送。

前置复核：已只读检查 #03 的 `554a66c` 三个生产文件 diff 与 `subtask-03.md`，未发现需要阻断的重要问题。

## 第 1 轮：存储读取异常不应打断 join

- 依据：`credential()` 在 socket open 回调中直接访问 `localStorage` 与 `getItem()`。浏览器策略拒绝存储访问，或者读取抛异常时，回调中断、join 没有发出，角色只能停在 dial 等失活重试。
- 回归：分别模拟 `localStorage` 属性访问抛错、有存储对象但 `getItem()` 抛错；确认可回退入场凭据，或无凭据按新角色发送 join，进入 welcome。
- 最小修改：只在凭据读取边界捕获存储异常，回退 `JoinArgs.token`，正常存储优先级保持原有行为。
- 红：`npx vitest run tests/connection.test.ts`，退出 1；`2 failed | 32 passed (34)`，失败分别为 `storage access denied` 与 `storage read failed` 逃出 open 回调。
- 绿：同一命令退出 0；`1 passed (1)`、`34 passed (34)`。

## 第 2 轮：再次入场必须先结束上一轮连接

- 依据：`open()` 直接覆盖 join 并调用 dial，虽然代次保护了迟到回调，但上一条 socket 没有 close、旧 idle 计时器失去句柄；退避期间 open 同样遗留 retry 计时器；上次终止的 code/message 也跟进新的 dial。
- 回归：分别覆盖在线时再次 open、退避时再次 open、致命错误终止后再次 open；断言旧 socket 被关闭、只剩新一代 idle 计时器、close 后零计时器，旧 close/welcome 不碰新连接，旧错误不带进新入场。
- 最小修改：open 复用现有 clearRetry/teardown，清本轮错误，再建立新一代连接；不扩展领域职责或改变重试阈值。
- 红：`npx vitest run tests/connection.test.ts`，退出 1；`3 failed | 34 passed (37)`，旧 socket 实际未关、预期一个计时器实际两个、dial 仍携带 BAD_MESSAGE。
- 绿：`npx vitest run tests/connection.test.ts tests/connMask.test.ts`，退出 0；`2 passed (2)`、`47 passed (47)`。

## 第 3 轮：发送失败必须进入丢失连接状态

- 依据：`sendRaw()` 直接调用 socket send，抛出的异常逃出网络/UI 回调；socket 已经 CLOSING 但 close 尚未派发时，它又会静默丢弃消息，让状态继续显示 online。若 join 发送失败，原 onOpen 还会无条件进入 welcome。
- 回归：覆盖 join 发送抛错、在线操作发送抛错、close 回调尚未到达时 socket 已 CLOSING；断言异常不逃出、只排一次有限重试、失败操作不在新连接补发、只有成功发出 join 才进入 welcome。
- 最小修改：sendRaw 返回是否成功，发送异常或无法发送时复用 lostConnection；onOpen 仅在 join 成功发送后进入 welcome。不增加发送队列，也不重复执行不确定已送达的操作。
- 红：`npx vitest run tests/connection.test.ts`，退出 1；`3 failed | 37 passed (40)`，两个 `send failed` 逃出调用，CLOSING 场景仍为 online。
- 绿：`npx vitest run tests/connection.test.ts tests/connMask.test.ts`，退出 0；`2 passed (2)`、`50 passed (50)`。

## 汇总与边界

- 三轮各有独立缺陷、先红后绿；新增 8 条回归，连接用例由 32 条增加到 40 条。
- 最终定向命令 `npx vitest run tests/connection.test.ts tests/connMask.test.ts`：退出 0，2 文件、50 条全部通过；`git diff --check` 无输出、退出 0。
- 修改生产文件仅 `client/net/Connection.ts`；测试修改 `tests/connection.test.ts`，另有本日志。`idleWatch.ts` 已审阅，没有需要本轮修改的安全问题；没有新增超过 3 参数的方法。
- 定向使用现有假 socket 与假时钟运行实际 Connection 状态机；没有把它描述为真实浏览器或真实网络验证。全量、类型检查和构建由主 agent 集中执行。
- 范围外观察已交主 agent：`GameScene.ts` 的入场凭据读取与 welcome 凭据写入也直接访问 localStorage，存储禁用时仍可能在场景层抛错；本轮只修复被分配的连接层读取边界。
- 未提交、未推送、未部署，未修改任何重试/失活生产阈值或官方游戏数值。
