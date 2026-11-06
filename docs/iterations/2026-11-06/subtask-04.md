# Subtask 04：保存协调与停机生命周期

范围：`server/application/saveCoordinator.ts`、`server/index.ts` 及保存/启动/停机定向测试。不改官方数值、数据库 schema、部署或生产；共享分支不提交、不切分支。

已读 `CLAUDE.md`。先只读复核 #01 的 `server/inventory.ts` 与 `subtask-01.md`：正整数契约和红绿记录相符，未发现重要阻断问题。随后沿 `loop → flush`、`removePlayer → retire`、`startServer → close` 检查同步仓储调用、预算和资源所有权。

## 第 1 轮：预算用完后继续轮转，避免后续存档饿死

- 问题依据：`flush` 每次从 `dirty` 的固定首条开始，再处理 `offline`。首条持续失败且同步写入耗尽预算时，后面的在线/离线记录永远得不到机会；在线玩家每轮都有新进度时，也会耗完离线存档的预算。
- 回归：3 个用例用注入仓储推进确定性时钟，覆盖在线失败首条、离线失败首条、在线持续产生进度与离线积压并存。断言第二轮确实把后面的完整存档写入仓储。
- 红：`npx vitest run tests/saveCoordinator.test.ts -t '预算内轮转保存'`，退出码 1，3 failed / 16 skipped。前两例第二轮仍 saved=0/pending=2；第三例离线存档仍不存在。
- 改动：在线与离线交替获得写入机会，跨轮保留下一类的优先权；同步写入失败后才将该项移到同类队尾，失败数据仍留待重试。无预算时仍在一轮内逐条尝试。
- 绿：`npx vitest run tests/saveCoordinator.test.ts tests/saveOnDisconnect.test.ts tests/serverShutdown.test.ts tests/server.startup.test.ts`，退出码 0，4 文件 / 32 passed。

## 第 2 轮：重试等待受剩余期限约束

- 问题依据：停机重试条件在等待之前判断 deadline，但每次无条件等 500ms；保存快速失败、期限只剩几十毫秒时，仍会额外拖完一个重试间隔。这不是同步 SQLite 调用无法中断导致的可接受超时。
- 回归：真实启动内存仓储故障服务、真实 WebSocket 入场，给 40ms 保存期限，验证未保存条数及停机耗时小于 300ms。该阈值容纳网络/调度开销，但能区分原来的固定 500ms 等待。
- 红：`npx vitest run tests/serverShutdown.test.ts -t '重试等待不越过剩余保存期限'`，退出码 1，1 failed / 6 skipped；实际 503ms，预期 <300ms。
- 改动：单次重试等待取固定间隔与剩余期限的较小值，不改变期限或重试频率常量。
- 绿：`npx vitest run tests/saveCoordinator.test.ts tests/saveOnDisconnect.test.ts tests/serverShutdown.test.ts tests/server.startup.test.ts`，退出码 0，4 文件 / 33 passed。

## 第 3 轮：保存重试期间停止接入新连接

- 问题依据：停机开头只摘掉 WebSocket `connection` 监听，HTTP server 直到所有保存重试完成后才停止监听。因此等待重试时，新客户端仍能完成握手，然后成为无人接管、最后才被 terminate 的连接；停机开始并没有停止接入。
- 回归：真实 WebSocket 玩家入场后触发短期限故障停机，在保存重试窗口立刻建立第二条真实连接。断言新连接被拒绝，同时原玩家的未保存结果仍如实返回。
- 红：`npx vitest run tests/serverShutdown.test.ts -t '等待保存重试期间已经停止接收新连接'`，退出码 1，1 failed / 7 skipped；预期 refused，实际 open。
- 改动：在停机开头调用 HTTP close 停止监听，保存关闭 Promise；在收档、重试、detach、terminate 和 HTTP 连接清理完成后等待该 Promise，再关闭本调用拥有的 Store。无新增资源或异步保存抽象。
- 绿：`npx vitest run tests/saveCoordinator.test.ts tests/saveOnDisconnect.test.ts tests/serverShutdown.test.ts tests/server.startup.test.ts tests/server.connection.test.ts`，退出码 0，5 文件 / 47 passed。

## 最终结果与边界

- 三轮各自有独立失败证据、最小实现和真实定向 Vitest 验证。新增 5 个回归：公平性 3 例、截止时间 1 例、停止接入 1 例。
- 生产改动仅在 `server/application/saveCoordinator.ts` 与 `server/index.ts`；测试改动仅在 `tests/saveCoordinator.test.ts` 与 `tests/serverShutdown.test.ts`。启动、断线与连接测试仅运行，未修改。
- 启动资源清理审计：现有 listen 失败分支已清除两个定时器、关闭 WebSocket/HTTP server，并只关闭本调用创建的 Store；注入仓储仍归调用方。端口占用后立即复用用例在本次联合验证中通过，未为此添加防御逻辑。
- 同步 save 一旦开始仍无法中断，期限可以超出一次仓储阻塞时间；改动解决轮间公平性与额外等待，不声称消除了这个既有边界。库持续不可写时仍保留失败并返回 unsaved，进程退出后内存中的失败存档不会自动持久化。
- 全量测试由父任务集中执行；本子任务未提交、切分支、push 或修改部署/生产。
- 最终静态验证：`npm run typecheck` 退出码 0；`git diff --check` 退出码 0。
