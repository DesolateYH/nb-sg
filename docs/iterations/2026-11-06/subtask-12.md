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
