# 3 工作区 × 5 subtask × 5 轮 并行自我迭代

目标：在 `iterate/2026-11-06-20x3` 基础上，用 3 个独立 Orca 子工作区并行做 15 个
subtask，每个 subtask 连续自我迭代 5 轮，共 75 轮。每轮找一个有实际依据、可复现、
低风险的问题或改进，先写失败回归跑红，再最小修复跑绿；没有安全修复空间时做场景
回归审计并明确标记。

## 基线与环境

- 基线分支：`iterate/2026-11-06-20x3`。
- 每个工作区一个 child worktree，独立分支，文件所有权三向互不重叠。
- 依赖：把主仓库 `node_modules` 软链进各 worktree，禁止 `npm` 全量升级。
- 模型：3 个工作区共 15 个 worker，全部 `opencode` + `opencode-go/longcat-2.5-free`。

## 执行模型（方案 B）

- 3 个工作区：`iter-20261110-w1` / `w2` / `w3`。
- 每个工作区**串行**派 5 个 subtask worker（共 15 个），每个 worker 做 5 轮。
- 同一时刻每个工作区最多 1 个 worker（避免同 worktree 内 git/文件冲突）。
- 3 个工作区之间并行。
- 协调：一个 orchestration Run；worker 通过 `worker_done` 回报，协调会话审查、
  复验、合并。

## 15 个 subtask（文件所有权互不重叠）

### W1 — 服务端与领域规则

| # | 范围 | 主要文件 |
|---|---|---|
| T1 | 连接、协议与类型 | server/net.ts、server/infrastructure/*、shared/protocol.ts、shared/types.ts |
| T2 | 世界循环与房间 | server/loop.ts、server/spawner.ts、server/room.ts、shared/party.ts、duel.ts、waystation.ts |
| T3 | 战斗结算与运动模拟 | server/combatResolve.ts、shared/combat.ts、proj.ts、aim.ts、sim.ts、status.ts、regen.ts |
| T4 | 存档、背包与停机 | server/persistence.ts、inventory.ts、application/saveCoordinator.ts、index.ts、domain/profileRepository.ts、shared/domain/player/profile.ts |
| T5 | 角色、装备与活动 | shared/attrs.ts、equip.ts、items.ts、classes.ts、stats.ts、constants.ts、mobs.ts、achievement.ts、bounty.ts、craft.ts、gather.ts、npc.ts |

### W2 — 客户端连接、输入与场景

| # | 范围 | 主要文件 |
|---|---|---|
| T1 | 连接生命周期 | client/net/Connection.ts、idleWatch.ts、client/ui/connMask.ts、client/main.ts |
| T2 | 插值、和解与时钟 | client/net/Interpolator.ts、Reconciler.ts、ServerClock.ts |
| T3 | 场景编排 | client/scenes/GameScene.ts |
| T4 | 输入系统 | client/input/Keys.ts、Mouse.ts、Touch.ts、guard.ts、client/ui/touchLayout.ts、render/touchControls.ts |
| T5 | 音频、设置与菜单 | client/audio/sfx.ts、client/ui/settings.ts、ChatBox.ts、Menu.ts |

### W3 — 客户端渲染、界面与空间

| # | 范围 | 主要文件 |
|---|---|---|
| T1 | 渲染核心与状态表现 | client/render/Actors.ts、Sprites.ts、Effects.ts、Backdrop.ts、eliteAura.ts、statusAura.ts、statusIcons.ts、hpbar.ts、castCharge.ts、cursor.ts、dropIcon.ts、labels.ts |
| T2 | 地形、天气与环境 | client/render/ground.ts、tiles.ts、water.ts、sky.ts、ambient.ts、weather.ts、light.ts、postfx.ts、shadow.ts、grain.ts、noise.ts、blink.ts、shared/weather.ts |
| T3 | 场景道具与植被 | client/render/props.ts、house.ts、ruinwall.ts、steles.ts、foliage.ts、bamboo.ts、bambooLayout.ts、gatherNodes.ts、npc.ts、waystation.ts、project.ts、scorch.ts、tracks.ts、rim.ts |
| T4 | HUD 与界面布局 | client/ui/Hud.ts、hudLayout.ts、questBar.ts、questBarLayout.ts、zoneBanner.ts、safeArea.ts、skillBar.ts、skillInfo.ts、keyHints.ts |
| T5 | 地图、引导与空间数据 | client/render/minimap.ts、worldMapView.ts、client/ui/worldMap.ts、targetSpots.ts、guide.ts、shared/map.ts、aoi.ts、pathfind.ts、domain/guide.ts、domain/targetSpots.ts |

## 每个 subtask 的 5 轮协议

每轮：审计当前代码与调用依据 → 选一个真实可复现、低风险的问题/优化 → 先写失败
回归并真实跑红 → 最小修复 → 定向 vitest 跑绿 → 记日志。后轮可复核前轮。

- 若候选已正确或没有安全实现空间，允许做有意义的场景回归审计，但须明确标记
  「审计/测试强化，未修复产品代码」。
- 不可制造无用改动或伪造失败。
- 测试命令：`npx vitest run --maxWorkers=1 <相关文件>`，不跑全量（协调会话集中跑）。
- 每轮保存真实红/绿结果摘要到本任务日志。
- 每轮测试绿后由 worker 在本 worktree 本地提交，提交信息中文
  `type(scope): 一句话说清为什么`。
- 5 轮结束运行自己的定向测试、`npm run typecheck`、`git diff --check`；带失败交付
    视为未完成。

## 约束（沿用仓库约定）

- 小结构体按值传递；方法除 context 外参数超过 3 个时，在实现方法上方定义 args
  结构体（TS interface）。
- 标准 DDD：规则放领域层、编排放应用层、存储/网络放适配层。
- 接口 response 资源 ID 字段叫 `id`；数据库字段带资源名前缀。
- 不改官方数值、生成地形、数据库 schema、部署、依赖升级（tier 4）。
- 不访问远端/生产/部署；不改现有未跟踪文件；不切换分支。
- 新增或改签名遵守约定；不为凑轮次全局迁移既有签名。

## 日志与交付

- 日志目录：`docs/iterations/2026-11-10/`，每个 subtask 一份
  `subtask-wX-tY.md`。
- 每个 worker 最终回报：5 轮执行情况、每轮实际改动/审计结果、日志路径、测试命令
  与计数、变更文件、本地 commit SHA、工作区路径、遗留风险。
- 协调会话负责逐批审查、复验、合并，并在全部完成后做集中验证与汇总。
