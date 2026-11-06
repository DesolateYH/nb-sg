# 18 采集与成长活动：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-18-20261106`
- 分支：`DesolateYH/iterate-18-20261106`；开始时 `git status --short` 无输出。
- 依赖：父会话按授权将本 worktree 的 `node_modules` 软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未安装或升级依赖。
- 约束：只在本 worktree 工作；不访问远端、生产或部署，不改官方数值、地形、数据库 schema 或社交处理器；每轮子任务不提交，由父会话审查验证后本地提交。

## 第 1 轮：满包打造允许使用材料腾出的格子

- 子任务：`round1_craft_transaction`，本轮为产品缺陷修复；由父会话显式派出，未再派子任务。
- 审计依据：`server/net.ts` 的 craft 消息分支调用 `handleCraft`；该函数原先先 `addItem(p, r.out, 1)`，然后才扣材料；`server/inventory.ts` 的 `addItem` 按当前格子数量判断容量，而 `consumeItem` 可以移除恰好耗尽的材料格，因此满包但扣料可腾格时被提前拒绝。
- 最小修改：只在 `handleCraft` 编排中克隆背包数组及各槽位对象，在副本上扣材料、放成品，成功后一次替换背包并扣五铢；副本失败不影响原背包及已持有的槽位引用，继续使用现有领域表和背包规则。
- 新增回归：`tests/economyIteration.test.ts` 按真实三个配方分别验证耗尽多格、只耗尽一格、所有材料仍有剩余这三种满包场景，共 9 例；检查成品、材料、货币、无关物品及失败时原背包/槽位对象不变。
- 既有用例修正：`tests/craft.test.ts` 的“背包满时不扣材料也不扣钱”原先恰好用尽所有材料，与本轮目标矛盾；现在每样材料多备一份，让扣料后仍无空位，继续覆盖真实失败路径，保留原断言。

### 真实红阶段

命令：`npx vitest run --maxWorkers=1 tests/economyIteration.test.ts`

```text
Test Files  1 failed (1)
     Tests  6 failed | 3 passed (9)
Duration  3.24s
```

失败原因均为可腾格场景的成品数量：`AssertionError: expected +0 to be 1`，与目标缺陷一致；不是导入、环境或测试语法错误。此时未修改产品实现。

### 真实绿阶段

命令：`npx vitest run --maxWorkers=1 tests/economyIteration.test.ts tests/craft.test.ts`

```text
Test Files  2 passed (2)
     Tests  34 passed (34)
Duration  2.35s
```

- 本轮变更文件：`server/net.ts`、`tests/economyIteration.test.ts`、`tests/craft.test.ts`、本日志。
- 边界：未修改配方数量/金额、未改函数签名或数据库结构；本轮验证真实处理器与内存房间，不包含浏览器界面或网络端到端。
- 父会话复核：审查副本事务未改任何其它角色字段、失败不触碰原槽位；独立重跑相同定向命令，2 文件 / 34 用例通过（1.16s），`git diff --check` 退出 0。
- 本地提交：`fix(craft): 满包打造使用耗材腾出的空间`，SHA 在下一轮日志与最终交付中记录。
