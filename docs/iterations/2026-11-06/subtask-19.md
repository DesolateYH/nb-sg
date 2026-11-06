# 19 目标引导与成就：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106`
- 分支：`DesolateYH/iterate-19-20261106`
- 起点：`9971457`
- 执行方式：本会话显式派出三个原生子任务，按第 1 → 2 → 3 轮串行执行；负责人审查、复验并逐轮本地提交。
- 边界：仅本任务所有权文件和本日志；不访问远端、不部署、不修改官方数值、地形、数据库 schema 或已有未跟踪文件。
- 依赖：将 `/Users/ws.qiu/orca/projects/nb-sg/node_modules` 软链至本 worktree，未安装或升级包。
- 既有规范：已读取 `CLAUDE.md` 与本日期 `plan.md`；领域规则、客户端编排与存储边界按现有 DDD 分层处理，新增或改签名遵循用户参数约定。
- 初始定向基线：`npx vitest run --maxWorkers=1 tests/targetSpots.test.ts tests/achievement.test.ts tests/stats.test.ts`，exit **0**，**3 文件 / 52 用例通过**（18:14:09 开始）。引导基线及真实红绿见第 1 轮。

## 第 1 轮

### 审计依据与问题场景

- 当前调用链：`client/scenes/GameScene.ts:501–509` 在每次 welcome 中调用同一个实例的 `guide.bind(m.token)`；`:1345–1354` 在快照同步时先 `seed`，再按走路、锁定、背包、悬赏和交差状态 `record`；`:450–451` 把设置页跳过、重看直接转发给 `skip` / `restart`。
- 修复前 `client/ui/guide.ts` 的 `bind` 无条件重读本机偏好并重置 `seeded`。`hasGuidePrefs` 遇到读取异常返回 false，`loadGuidePrefs` 返回默认空进度，`saveGuidePrefs` 吞掉写入异常，因此正在使用的内存状态会在同凭据重连时被默认值或旧存档覆盖。
- 可复现场景一：新角色首次快照已完成初始化，随后走路、攻击；引导存储读取失败，或新增进度因存储配额写入失败。相同凭据重连后进度被覆盖，增长后的战绩又触发老角色判定，预期第 3 条 `bag` 实际变为隐藏。
- 可复现场景二：老角色首次自动跳过，用户从设置页重看并已走路；读取失败或重看状态写入失败后，同凭据重连会恢复旧跳过状态或重新自动跳过，预期第 2 条 `attack` 实际变为隐藏。
- 两个场景均在真实 `Guide` 实例上模拟 Storage 读、写方法抛错，不新增非法领域输入。这里验证的是 Guide 存储边界，并未运行浏览器或声称端到端验证。`GameScene` 在调用 bind 前直接写 `sg_token` 的异常边界属于任务 20 已登记事项，本轮未越界修改。

### 最小修复与范围

- `client/ui/guide.ts`：同一非空凭据再次绑定直接返回，保留当前会话的 `prefs`、`fresh`、`seeded`。首次绑定或切换凭据仍读各自存档、重置首次快照判定；同步修正 bind 和 seed 注释，说明重连保留会话状态。
- `tests/guide.test.ts`：新增当前进度、手动重看各自的读取失败 / 写入失败回归，共 4 个用例；新增 1 个角色切换保护用例，验证切换仍读各自存档、首次老角色仍自动跳过、切回已有进度仍继续。更新现有同凭据重连用例名称及 seed 注释，与最终语义一致。
- 未修改 `shared/domain/guide.ts`、共享类型或基建；未新增依赖、未变更方法签名。本轮规则仍由领域函数决定，调整只发生在既有客户端绑定生命周期。

### 真实红绿验证

- 先只添加回归，再运行 `npx vitest run --maxWorkers=1 tests/guide.test.ts`：exit **1**，1 文件，**4 失败 / 34 通过 / 共 38 用例**，18:15:16 开始。失败原因是期望 `bag` 或 `attack`，实际得到 `null`，并非导入、语法或环境错误。
- 随后加入最小修复，用相同命令运行：exit **0**，1 文件，**38 / 38 用例通过**，18:15:41 开始。
- `git diff --check`：exit **0**。未运行全量、类型检查或构建，由父会话复验。

红阶段原始输出：

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106

 ❯ tests/guide.test.ts (38 tests | 4 failed) 10ms
     × 同凭据重连在存储读取失败时保留当前会话进度 3ms
     × 同凭据重连在存储写入失败时保留当前会话进度 0ms
     × 同凭据重连在存储读取失败时保留老角色的手动重看 0ms
     × 同凭据重连在存储写入失败时保留老角色的手动重看 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储读取失败时保留当前会话进度
 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储写入失败时保留当前会话进度
AssertionError: expected null to be 'bag' // Object.is equality

- Expected:
"bag"

+ Received:
null

 ❯ tests/guide.test.ts:277:20
    275|     // 重连第一帧的战绩已经增长，不该重新把本会话的新角色判成老角色。
    276|     g.seed({ level: 2, kills: 1, bounties: 0 })
    277|     expect(g.step).toBe('bag')
       |                    ^
    278|     expect(g.skipped).toBe(false)
    279|   })

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储读取失败时保留老角色的手动重看
 FAIL  tests/guide.test.ts > Guide > 同凭据重连在存储写入失败时保留老角色的手动重看
AssertionError: expected null to be 'attack' // Object.is equality

- Expected:
"attack"

+ Received:
null

 ❯ tests/guide.test.ts:295:20
    293|     g.bind('tok-old')
    294|     g.seed({ level: 8, kills: 40, bounties: 3 })
    295|     expect(g.step).toBe('attack')
       |                    ^
    296|     expect(g.skipped).toBe(false)
    297|   })

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 34 passed (38)
   Start at  18:15:16
   Duration  508ms (transform 79ms, setup 0ms, import 150ms, tests 10ms, environment 0ms)
```

绿阶段原始输出：

```text
RUN  v4.1.11 /Users/ws.qiu/orca/workspaces/nb-sg/iterate-19-20261106


 Test Files  1 passed (1)
      Tests  38 passed (38)
   Start at  18:15:41
   Duration  894ms (transform 114ms, setup 0ms, import 191ms, tests 13ms, environment 0ms)
```

### 自审与剩余边界

- 本轮修复 1 个产品缺陷；保护用例单独列出，不计为另一缺陷。
- 同凭据重连以内存会话为准，因此不会在重连时采纳其他标签页或开发者工具刚修改的本机引导偏好；新实例、刷新页面和实际角色切换仍重新读存储。
- 写入失败后刷新页面仍可能丢失未落盘偏好，这是原有客户端偏好存储的边界；本轮只保证同实例、同凭据重连不会主动清掉内存状态。
- 自审未发现角色隔离、首次老角色自动跳过或手动重看语义回归；未提交、切分支、访问远端、部署或修改其他轮次。

### 负责人审查与复验

- 子任务：`/root/round1_guide_reconnect`；已独立完成本轮审计、红绿测试和最小修复，未提交。
- 规格审查：只改同实例同凭据的重连行为；空凭据、首次绑定、切换凭据、首次老角色判定继续保留。4 个失败回归与 1 个角色切换保护用例符合真实场景，没有扩展玩法或数值。
- 代码审查：领域函数和存储适配未改，客户端生命周期只增加同凭据幂等判断，无签名或协议变更；已扫描相关 bind / seed 注释与用例名称，保持语义一致。
- 负责人重新执行 `npx vitest run --maxWorkers=1 tests/guide.test.ts`：exit **0**，**1 文件 / 38 用例通过**，18:17:09 开始；`git diff --check`：exit **0**。
- 复验通过后负责人提交本轮，提交号将在最终交付表列出。

## 第 2 轮

待第 1 轮负责人复验、提交后启动。

## 第 3 轮

待第 2 轮负责人复验、提交后启动。

## 最终验证

待三轮结束后记录。
