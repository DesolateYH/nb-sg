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
