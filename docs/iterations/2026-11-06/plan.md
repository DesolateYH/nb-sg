# 20 个 subtask × 每项 3 轮自我迭代

目标：在既有游戏玩法上修复实际缺陷、改善体验和技术可靠性，完成 20 个独立子任务，每项连续迭代 3 轮。

基线：`master` 的 `e046a71`；`npm test` 为 112 个文件、1668 个用例通过。本地分支 `iterate/2026-11-06-20x3`。已有未跟踪文件 `docs/superpowers/plans/2026-11-02-onebot-chime-followup.md` 不属于本次工作。

方法：最多三个子 agent 同时执行，各自拥有互不重叠的文件。每轮查找一个有实际依据的问题或改进，先复现测试失败，再修复并运行定向测试；单个红绿重构循环不算三轮。每项写独立日志，父 agent 检查差异并进行全量测试、类型检查和构建。没有安全改动的候选要明确记录放弃原因，不能以无意义改动填数。

约束：遵循用户 DDD、参数与资源 ID 命名要求；遵循项目官方数值出处约定。不改平衡数值、生成地形、部署或生产数据；不新增重型依赖；只保留本地提交。

| 编号 | 范围 | 主要实现边界 | 状态 |
|---|---|---|---|
| 01 | 背包物品事务 | server/inventory.ts | 已完成（3/3） |
| 02 | 角色存档恢复 | persistence、domain/player/profile | 已完成（3/3） |
| 03 | 服务端联机边界 | net、infrastructure | 已完成（3/3） |
| 04 | 保存协调与停机收尾 | application/saveCoordinator、index | 已完成（3/3） |
| 05 | 客户端连接生命周期 | Connection、idleWatch | 已完成（3/3） |
| 06 | 插值与服务器时钟 | Interpolator、ServerClock | 已完成（3/3） |
| 07 | 移动预测和解 | Reconciler | 已合入（3/3） |
| 08 | 桌面输入 | Keys、Mouse、guard | 已合入（3/3） |
| 09 | 触屏输入 | Touch、touchLayout | 已合入（3/3） |
| 10 | 设置与音频 | settings、sfx | 已合入（3/3） |
| 11 | 战斗命中和弹道 | combatResolve、proj、aim | 已合入（3/3） |
| 12 | 房间应用命令 | room | 已合入（3/3） |
| 13 | 世界循环与刷怪 | loop、spawner | 已合入（3/3） |
| 14 | 共享运动模拟 | sim | 已合入（3/3） |
| 15 | 寻路和视野 | pathfind、aoi | 已合入（3/3） |
| 16 | 状态与恢复 | status、regen、combat | 已合入（3/3） |
| 17 | 装备与属性 | equip、attrs、classes | 已合入（3/3） |
| 18 | 采集与成长活动 | gather、craft、bounty、npc、waystation | 已合入（3/3） |
| 19 | 目标引导与成就 | guide、targetSpots、achievement、stats | 已合入（3/3） |
| 20 | 界面展示与布局 | UI 展示、布局与场景集成 | 已合入（3/3） |

每个 `subtask-NN.md` 是对应三轮的执行记录，包含实际修改、验证命令和输出摘要。实施中按证据收窄或调整具体候选，保持文件所有权清晰。

跨任务发现与交接：

- 18：`handleCraft` 在满包时先入包后扣材料；即使消耗材料可腾格也会拒绝。核验后修复事务编排。
- 20：`GameScene.ts` 直接读写 `localStorage` 的凭据入口缺少异常边界，可能绕过 Connection 的容错；检查隐私/禁用存储场景。

执行方式变更（用户追加指令）：07–20 各建一个独立 Orca 会话与 child worktree，每会话显式串行派出3个subtask。协调 Run：`run_e670246f86ee`。各会话按 assignments/NN.md 执行并回报，本会话收到完成通知后审查和汇总。06 三轮属于测试强化审计，未发现安全的生产代码修复，不计为3个产品缺陷。

协调补充授权：

- 15：已独立复现 `pathTo(BAJUN_EAST,1345,159,1409,191)` 返回穿过阻塞格(42,5)的直线（128等分中58个样本阻塞）。授权扩展到 `shared/map.ts` 的运行时寻路函数与专用测试；禁止修改生成地形。回复原消息 `msg_3a04cd6a69b0`，要求覆盖直连、拉直和精确末点，保持确定性。
- 20：存储不可写时，首次welcome token未保留在Connection内存会让后续重连创建新角色。05已结束，授权20扩展到 `client/net/Connection.ts` 和 `tests/connection.test.ts`，仅处理该凭据链路；要求新角色open与旧代次隔离。回复原消息 `msg_31405694d6e3`。

最终交付（2026-11-09）：20项×3轮全部完成，全部代码与审查回修已合入本地分支；136文件2008用例、类型检查、构建、真实WS与浏览器验证通过。详见 [summary.md](summary.md) 和 [qa.json](qa.json)。
