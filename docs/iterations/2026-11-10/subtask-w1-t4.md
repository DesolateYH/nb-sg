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
