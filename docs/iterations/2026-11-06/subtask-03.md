# Subtask 03：服务端联机边界

范围：`server/net.ts` 的联机适配层、`server/infrastructure/*` 与分配的网络测试。基线分支 `iterate/2026-11-06-20x3`。不改房间领域、启动部署、官方平衡数值，不提交或推送。

## 第 1 轮：连接终止后停止处理排队消息

- 原因：`reject()` 只发送错误并调用 `close()`，消息监听器没有终止状态；`close`/`error` 清理也没有封住入场。因此未入场连接被拒后仍可执行后续 `join`，创建没有可用 socket 的玩家；已入场连接也能在 `close` 事件前继续修改角色。
- 回归：新增三个测试，分别覆盖未入场被拒后 join、已入场被拒后的排队聊天命令、error 后 readyState 尚未更新时 join。
- 最小修改：连接适配器记录 `ended`，在 reject/close/error 时置位；message 在终止或 socket 不再 OPEN 时直接返回。资源释放仍走原有 room 清理。
- 红：`npx vitest run tests/net.attachConnection.test.ts`，退出 1；`3 failed | 2 passed (5)`，两例预期 0 个玩家实际为 1，排队聊天使冷却从 0 变成 2。
- 绿：`npx vitest run tests/net.attachConnection.test.ts tests/net.connectionLimits.test.ts tests/net.slowConnection.test.ts tests/net.messageSize.test.ts tests/net.versionHandshake.test.ts tests/net.versionMismatch.test.ts tests/net.duplicateToken.test.ts`，退出 0；`7 passed (7)`、`34 passed (34)`。

## 第 2 轮：上层主动 close 同样进入关闭宽限期

- 原因：计时器只在自己判定 join/slow 过期时设置 `killAt`。已入场连接被 BAD_MESSAGE 等路径主动 close 后，真实 ws 进入 CLOSING；原扫描既不建立短关闭期限，也不会再被入场期限回收，至少要等失活期限或 ws 自身 30 秒兜底。关闭握手期间继续回 pong 还会推迟失活。
- 回归：计时器单测覆盖 CLOSING、999/1000ms 边界、期间 pong 不续期；协议层测试覆盖 join → 非法 JSON → CLOSING → 强制回收。
- 最小修改：扫描认出 CLOSING 时仅首次设置 `killAt`，复用原有到点 terminate 路径；不重复发错误、ping 或 close。
- 红：`npx vitest run tests/connectionWatch.test.ts tests/net.slowConnection.test.ts`，退出 1；`2 failed | 19 passed (21)`，两例均预期 terminated 为 true、实际 false。
- 绿：`npx vitest run tests/connectionWatch.test.ts tests/net.slowConnection.test.ts tests/net.attachConnection.test.ts tests/net.connectionLimits.test.ts`，退出 0；`4 passed (4)`、`36 passed (36)`。

## 第 3 轮：零容量令牌桶不能首次漏放

- 原因：`take()` 的新键分支无条件返回 true，并记下 `burst - 1`。容量为 0 时第一次仍成功，每换一个地址或凭据都能再漏放一次。已有网络测试使用零容量表达不放行，但只验证无凭据的新角色不经过凭据闸，未覆盖真正取令牌。
- 回归：令牌桶直接覆盖首次、新键、回充与清理后的零容量；联机测试分别覆盖零建连容量、零凭据入场容量。原有无凭据新角色绕过凭据闸的正常行为继续保留。
- 最小修改：不足一个完整令牌的桶在查表前直接返回 false，不分配无用键；不改变任何生产默认阈值。
- 红：`npx vitest run tests/attemptLimiter.test.ts tests/net.connectionLimits.test.ts`，退出 1；`3 failed | 19 passed (22)`，直接取令牌实际 true，两个协议测试实际收到 welcome。
- 绿：同一命令退出 0；`2 passed (2)`、`22 passed (22)`。

## 汇总验收与边界

- 修改 3 个生产文件、5 个测试文件，新增 8 条回归，另有本日志；没有新增方法或扩大跨层职责。地址信任规则已审阅，本轮未修改。
- 最终定向命令：`npx vitest run tests/net.attachConnection.test.ts tests/net.connectionLimits.test.ts tests/net.slowConnection.test.ts tests/net.messageSize.test.ts tests/net.versionHandshake.test.ts tests/net.versionMismatch.test.ts tests/net.duplicateToken.test.ts tests/attemptLimiter.test.ts tests/clientAddress.test.ts tests/connectionWatch.test.ts`。
- 实际结果：退出 0，`10 passed (10)`、`71 passed (71)`；`git diff --check` 无输出，退出 0。
- 剩余边界：外部 close 的宽限从首次扫描发现 CLOSING 起算，最大回收延迟为扫描间隔加关闭宽限；房间资源仍由 ws 的 close/error 回调释放。新增用例通过现有 socket 替身和假时钟验证协议与计时，真实端口、全量测试、类型检查和构建由主 agent 集中执行。
- 未提交、未推送、未部署；未改变生产默认限流参数或官方游戏数值。
