# 12 房间社交命令：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-12-20261106`。
- 范围：`server/room.ts` 社交领域方法、`server/net.ts` 组队/切磋处理器、`shared/party.ts`、`shared/duel.ts`；本任务独立测试 `tests/socialIteration.test.ts`。
- 执行：由负责人串行派出第 1、2、3 轮子任务，负责人审查、复验与本地提交；子任务不提交。
- 依赖：负责人按要求将主项目 `node_modules` 软链到本 worktree，未安装或升级依赖。

## 第 1 轮：组队领域入口保持成员唯一性

### 审计依据与改动

- `server/net.ts` 的 `handlePartyInvite` 已拒绝自身邀请、已在队成员；`handlePartyAccept` 在接受前再次检查 `inParty(playerId)`。当前网络路径已经防住自身/重复入队，本轮不宣称修复网络可利用漏洞。
- `rg -n 'joinParty\(' --glob '*.ts'` 确认实际入口包括 `handlePartyAccept` 和 `tests/server.drops.test.ts` 的领域方法直接调用。`Room.joinParty` 自身原来只判断容量，直接调用会追加同一成员，跨队加入还会覆盖 `partyIdOf`、让旧成员数组与反查索引不一致。
- `Room.joinParty` 在创建队伍之前拒绝自身入队和已有队伍的 joiner；无效调用不留下单人队，已有队伍保持原状。规则保留在现有房间领域入口，未改签名与玩法上限。
- 新增 5 个领域回归：自身入队、同队重复入队、跨队重复入队、拒绝前无副作用、正常成员邀请及满员限制。

### 真实红/绿记录

1. 红：`npx vitest run --maxWorkers=1 tests/socialIteration.test.ts`，退出码 1。

   ```text
   Test Files  1 failed (1)
        Tests  4 failed | 1 passed (5)
   Duration  1.61s
   ```

   4 个失败均为 `AssertionError: expected true to be false`；原方法接受了自身/重复/跨队成员，并非编译或测试初始化错误。

2. 绿：`npx vitest run --maxWorkers=1 tests/socialIteration.test.ts tests/party.test.ts tests/server.drops.test.ts`，退出码 0。

   ```text
   Test Files  3 passed (3)
        Tests  62 passed (62)
   Duration  8.86s
   ```

3. `git diff --check` 退出码 0。

### 边界与风险

- 这是产品代码的领域不变量加固；不把当前网络已拦截的路径描述成网络缺陷。
- 网络处理器原有前置验证仍然成立，因此原先的满员提示保持原行为；未改邀请生命周期、切磋、经验/掉落数值或数据库。
- 负责人审查：前置校验发生于所有写入之前，无需迁移既有签名；检查当前网络前置条件未发现兼容性回归。负责人独立复跑同一绿命令，3 文件 62 例通过（7.81s）。


## 第 2 轮：入场后撤销双方旧切磋邀请

### 审计依据与改动

- 第 1 轮独立审查：复核 `962c0aae754b32f0a9ce7a2f62e9e6e2e922e86b` 的领域校验及 5 个回归；校验位于任何写入之前，网络接受处理器保留既有前置检查，正常邀请与容量覆盖仍在，未发现阻断问题。
- `handleDuelRequest` 可以由同一人向多人发出请求；`handleDuelAccept` 原来只删除当前接收者的 key，其他涉及参战双方的请求不会失效。`server/loop.ts` 的快照直接读取 `duelInvites`，`client/ui/Menu.ts` 的 `renderParty` 根据该字段展示应战按钮，因此残留请求有真实 UI/消息调用路径。
- 复现 A 邀 B、A 邀 C、C 接受、A 收手、B 接受：B 可沿用 A 上一场前的邀战直接建立下一场；双方交叉邀战也会在收手后用另一封旧邀请续场。
- 新增 `Room.clearDuelInvites(playerId)` 统一收、发双方邀战撤回规则；成功接受且在线/存活/空闲/距离校验均通过后，应用处理器调用它清理两位参与者的旧请求。离线流程复用同一领域方法，保持原来的收发双向清理语义。
- 新增 4 例：多目标旧邀请不能重开、交叉邀请只开一场、双方收发邀请撤回且无关双方可继续接受、接受失败仍保留给第三人的请求。

### 真实红/绿记录

1. 红：`npx vitest run --maxWorkers=1 tests/socialIteration.test.ts`，退出码 1。

   ```text
   Test Files  1 failed (1)
        Tests  3 failed | 6 passed (9)
   Duration  1.51s
   ```

   第 1 例本应无切磋却得到 `{ foeId: 'b', hp0: 120, remain: 90 }`；第 2 例切磋记录数应为 0 却为 2；第 3 例仍残留参战者收、发的两封请求。失败均为真实状态断言，不是初始化或编译错误。

2. 绿：`npx vitest run --maxWorkers=1 tests/socialIteration.test.ts tests/duel.test.ts tests/party.test.ts`，退出码 0。

   ```text
   Test Files  3 passed (3)
        Tests  55 passed (55)
   Duration  1.64s
   ```

3. `git diff --check` 退出码 0。

### 边界与风险

- 仅在成功开始切磋时撤回涉及双方的旧邀请；接受失败仍只消耗被接受的那封请求，无关玩家之间的请求保留。
- 没有新增 TTL 或时间过期规则，没有调整切磋时长、距离、伤害、恢复数值或其他玩法；有新切磋意愿时仍可重新邀战。
- 未改共享类型、测试基建、经济处理器或其他任务文件；子任务未提交，交由负责人复验与提交。

- 负责人审查：领域清理只删除涉及指定玩家的收发请求，成功入场后调用不影响失败分支；离线复用保持原行为。独立复跑同一 3 文件命令，55 例通过（1.80s）。
