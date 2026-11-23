# nb-sg 给 AI 的项目须知

## QQ三国 知识库（docs/kb-qqsg）

`docs/kb-qqsg/` 是 git submodule，指向私有仓库 `DesolateYH/kb-qqsg`。
里面是 AI 从官方论坛 / 官网 / B站 / 玩家群聊整理的《QQ三国》游戏知识：
术语大全、系统攻略（法连破甲、装备转移、升级经验、五铢经济、家园成本）、
物价参考、职业高阶技能与飞升天书、元神灵兽奥义、更新公告存档。

**什么时候查**：碰到 QQ三国 的玩法、术语、系统机制、职业技能、经济数值、
版本内容这类"原作是怎样的"问题时，先查这里，别直接联网重新考据。

**怎么查**（目录名是中文，用 rg 全文搜最快）：

```bash
rg -i '法连|破甲' docs/kb-qqsg          # 找机制
rg -l '奥义' docs/kb-qqsg                # 先定位文件再读
cat docs/kb-qqsg/README.md               # 18 个文件的分类索引
```

**可信度边界，两条不能混**：

1. 知识库是 **AI 整理的二手资料**，价格类数据还有时效性。可以拿来理解玩法、
   取术语和设计灵感。
2. **写进代码的数值仍然只认 `docs/superpowers/reference/qq-sanguo-official-data.md`**
   ——那份文档标了每条的可信度和官网出处，是本仓库唯一的数值出处。
   知识库和它冲突时以它为准；知识库里有它缺的数据，先把出处补进那份文档再用。

**新增知识**：改 `docs/kb-qqsg/` 里对应分类的文件，在 submodule 目录内
commit + push；价格类文档只追加新记录，不改历史数据。改完回到主仓库
`git add docs/kb-qqsg` 提交新的 submodule 指针。

新克隆仓库后知识库是空目录，跑 `git submodule update --init` 拉下来
（私有仓库，需要有权限的 SSH key）。

## 验证与并行迭代（2026-11-03 自我迭代沉淀）

- 单文件验证先跑 `npx vitest run tests/<name>.test.ts`：首次启动约 10 秒，
  热缓存后不到 1 秒。全量 `npx vitest run` 首次约 5 分钟、热缓存约 20 秒。
- 类型检查 `npm run typecheck`（`tsc --noEmit`），根目录 `vite.config.ts` 也在
  `include` 里，改客户端入口后必跑。
- 测试环境是 **node，不是 jsdom**：只有纯函数能直接单测。DOM / Phaser 层要靠
  `client/ui/*Layout.ts`、`client/render/*` 里的纯数据函数承载断言，画法本身
  只能靠代码审查与截图脚本 `scripts/shot.mjs`。
- 并行 worktree 里跑测试要把主仓库的 `node_modules` 软链进去（worktree 不共享）；
  端口类用例一律用 `startServer(0, ':memory:')`，不要碰仓库根的 `sg.db`。
- 全量并行跑时偶发 1–2 个与改动无关的失败（例如 `tests/sfx.test.ts` 在扫描源码
  时撞上并行 IO）。判定前先单文件复跑；单文件全绿且第二次全量全绿就不算回归。
- 提交信息用中文，格式 `type(scope): 一句话说清为什么`；一个提交只做一件事。

## 2026-11-11 自我迭代沉淀（10 lane × 10 轮，54 提交）

- **worldYOf 会把 Infinity 钳成 0**：`client/render/project.ts` 的 `worldYOf` 对非有限
  输入返回 0。因此鼠标/输入层的「非有限坐标不入队」守门必须在转换**之前**检查原始
  屏幕坐标（`p.worldX`/`p.worldY`），否则 Infinity 落点会变成合法的 0 坐标入队。
  见 `client/input/Mouse.ts`。
- **bearingFromVillage 非有限坐标返回空方位 `''`**，不是 `DIRS[0]`；测试断言以 `''` 为准。
- **`sumAttrs` 的类型转换**：`Attrs` 无索引签名，`a as Record<string, unknown>` 不过
  tsc，需经 `as unknown as Record<string, unknown>` 中转。
- **合并多 lane 时**：同一防御性改动常在多 lane 重复出现，合并冲突按「保留更严格版本」
  解决（`Number.isFinite` 优于 `Number.isNaN`；`!s || !Number.isFinite(...)` 优于仅有限性检查）；
  冲突的测试断言以更严格的新行为为准，并同步更新旧测试。
- 本轮未触碰 tier 4（部署/infra/schema/依赖），无 package.json/lock 变更。

## 2026-11-12 自我迭代（5 轮）

- **Touch 守门对齐 Mouse**：战场轻点必须在 `worldYOf` 转换**前**检查原始屏幕坐标
  `p.worldX`/`p.worldY` 的有限性，否则 Infinity 会被 `worldYOf` 钳成 0 反而入队。
  见 `client/input/Touch.ts`。
- **ringBoundary 非法 steps**：`Infinity`/`NaN`/非整数/`<3` 的 steps 会死循环或产出 NaN，
  统一退化为空数组；调用方需容忍空结果。见 `shared/map.ts`。
- **waterOutline 非有限尺寸**：`w`/`h` 为非有限或非正时直接返回 `[]`，并额外守
  `out.length === 0` 避免平滑阶段除以零。见 `client/render/water.ts`。
- **reject 幂等**：`attachConnection` 的 `reject` 入口加 `if (ended) return`，重复触发
  （计时器/慢连接/消息处理竞态）不会发第二条 error 或重复 close。见 `server/net.ts`。
- **派生函数 null 守门**：`maxHpOf`/`attackCdOf`/`powerOf` 与 `sumAttrs` 同步，
  对 `null`/非对象/非有限字段退化为基础值，不抛错也不传播 NaN。见 `shared/attrs.ts`。

## 2026-11-12 自我迭代 beam-2-2（5 轮，10 个新测试）

- **缓冲入口也要拷**：`Interpolator.push` 只在 `sample` 侧拷副本不够——调用方事后改
  对象（复用/对象池）会绕过入队守门。入口 `filter + map({...e})`，与既有的「对外一律
  给副本」对称。见 `client/net/Interpolator.ts`。
- **修裸索引要 grep 同式**：`STATUSES[s.id].harmful` 裸读有两处（`applyDispel` 与
  `Room.endDuel`），修一处会把未知 id 活着送进另一处。守卫与 `tickStatuses` 同式
  （未知保留/清已知有害），未知 id 的回收归 `knownStatuses` 入口管。
- **ignore 决策挡不住已提交的状态**：`driftMode` 判 ignore 时调用方是纯 no-op，但
  `reconcile` 若已把坏坐标写进 `this.state`，本地仍中毒。守门必须放在改动
  `pending/marks/state` 之前——坏快照整单丢弃回 0。见 `client/net/Reconciler.ts`。
- **Infinity 纠偏直接 ignore**：坐标经地图钳制不可能是 1e308 量级，无限纠偏只来自
  非有限坐标；snap 会把人钉到坏坐标上，smooth 会往 NaN 插一帧，都不如不动。
- **文档漂移按衍生数验**：4800 时代的数字散在 README 与注释里（地图尺寸、半图宽/
  环半径、横穿秒数 = 图边长/剑侍 220px/s）。`tiles.ts` 的 800px/24 块与显存数涉及
  Y_SCALE 压扁后的分块语义，本轮未动，留待后轮。

## 2026-11-12 自我迭代（第二批 5 轮，2398 → 2414）

- **查表守门一律 `hasOwnProperty`，不用真值检查**：`MOBS['toString']` 等原型链
  键是真值（函数/对象），`if (!cfg)` 拦不住，下一步读 `.drops`/`.exp` 照样抛错。
  `rollDrops` 已收紧（`server/spawner.ts`），同文件 `eliteAtkOf/eliteHpOf` 早就是
  范例。`killMob` 的 `MOBS[m.type].exp` 仍是裸读（backlog id 20），下轮照同模式修。
- **`rollDrops` 的 rand 注入消费两次**（概率判定一次、数量一次）：测上界夹回要喂
  交替序列 `[0, 1]`，常量源测不出来。见 `tests/server.drops.test.ts`。
- **`resolvePort(raw, fallback)`**：`PORT` 只有 1–65535 整数合法，其余回落默认并
  `console.warn`（含 `PORT=0`——`listen(0)` 的随机端口在部署场景无意义）。
  DEFERRED lane7 那条「PORT 非数字产 NaN」本轮已修（edf35f2）。
- **Phaser 对象伪造**：测试环境是 node，`Graphics` 用
  `{ fillEllipse: vi.fn() } as any` 即可断言「没调绘制」。
- **变异验证三板斧**（实现已对、需钉死行为时）：逐个去掉守卫跑单文件，
  每个变异应且只挂掉对应新测试；跑完 `git diff` 确认源文件无残留再 GREEN。

## 2026-11-18 si-d 自我迭代（10 轮，2424 → 2435）

- **评审会话可复用**：嵌套 subagent 受深度上限阻断，改用 `opencode run --session ses-falsify-si-d --model opencode-go/hy4-flash-free --agent general --auto "<prompt>"`，从第二轮起全程复用同一会话，不再每轮冷加载（快很多）。prompt 仍只给 claim + diff + 逐字 RED/GREEN，绝不给推理或 backlog。
- **Phaser Scene 复用 = 手动清理一切**：`Scene.restart()` 复用同一个实例，SHUTDOWN 时销毁全部 GameObject，但 ScaleManager 监听（游戏级）与按 Scene 存 WeakMap 的对象池不会自动清。GameScene 现在自己记下 5 个 scale 监听逐个 off，并在 SHUTDOWN 调 `disposeFxPool` 清池与 `fx*Live` 计数。新增场景级资源时照此模式挂 SHUTDOWN，否则重进几次就叠加回调 / 借到死对象。
- **锁定弹的命中目标可直接查表**：`projectileCanHit` 已把锁定弹限制到 `pr.targetId` 那一个怪，而 `room.mobs.get(pr.targetId)` 在子步开头本就取过（追方向用）。命中结算直接用这一个，别再每子步遍历整张怪表。
- **特效几何的 NaN 守门在纯数据函数里做**：`iconRow` 的 ratio 由 `remain / ICON_FULL_S` 得，非有限 remain 会在 `fillRect` 变成 NaN 宽却静默画坏；在纯函数里先把 remain 夹回 0 再除法，不要指望渲染层报错。
- **TDD 的红必须针对最终实现**：零速弹丸那条先做了「直接 return false」（全量回归炸到既有瞬击测试），再做「stepProjectiles 立即清理」（评审发现会提前删掉后来可命中的弹丸），最终用「按 dt 消耗 traveled 寿命」才通过。方向改了就要重新回退实现、重新抓 RED，不能沿用旧方案的红。
## 2026-11-18 si-f 自我迭代（战斗/技能域 10 轮，10 提交）

- **评审可复用一个会话**：嵌套 `subagent` 受深度上限阻断，改用
  `opencode run --session ses-falsify-si-f --model opencode-go/hy4-flash-free --agent general --auto`，
  后续每轮带同一个 `--session` 续跑，免去每轮冷加载 MCP。会话 ID 记在
  `.self-iteration/falsifier-session.txt`。评审会真跑测试、也会留下临时探针文件
  （如 `tests/_falsify.test.ts`），提交前先看 `git status` 清掉。
- **改「最近」为「最残血」会暴露隐含假设**：`applyAllyHeal` 原来恒挑施法者自己
  （距离 0），所以 foe 守卫/切磋隔离从来没被真正触发过。改成按血量挑之后
  必须显式排除对手、正在切磋的第三方，否则评审会用「残血对手被回血」打回。
- **昏迷打断蓄气要放在 cast 分支之前**：`stepPlayer` 里删除 castRemain 的守门
  必须在 `if (p.castRemain > 0)` 那段之前，否则已在读条的招照常 castDone。
- **切磋里的阵法曾经是空按钮**：`stepFields` 只遍历 `room.mobs`，对手不在其中；
  箭阵/旋箭阵要靠 `duelFoe(room, owner)` 才打得中人。

## 2026-11-23 自我迭代沉淀（30 轮 / 10 lane，32 提交）

- **全量套件的已知 flake**：`tests/measureMsgGapInput.test.ts --players=0|abc` 在满载时 5s/20s 超时（隔离单跑必过）；高并发 lane 还会在 `renderEnvironmentAudit` / `sceneryGeometryAudit` / `verifyDeployGuard` 上偶发 5s 超时。判定回归前先用 `npx vitest run --testTimeout=60000` 复跑，不要改测试超时配置文件。
- **CLI 边界测试用本地二进制**：spawn `./node_modules/.bin/tsx`，不要用 `npx tsx`——本机 npm exec 会卡住不返回（正是 measureMsgGapInput flake 的根因）。
- **并行 worktree 的验证套路**：把主仓库 `node_modules` 软链进 worktree；把 `.self-iteration/{RUNBOOK,baseline,lane-*}.md` 拷进去；redline-check 用 `--base <迭代开始时的 HEAD>`（不是 HEAD，lane 提交后 HEAD 会前移）和 `--state-dir .self-iteration`。
- **有限操作数也能溢出**：`Number.MAX_VALUE * 1.3` 这类「参数本身有限、乘积溢出」在 `partyShare`、`damageOf`、`tickStatuses(mag*stacks)` 三次复现。新增数值守门时只查入参 `Number.isFinite` 不够，要查最终计算结果。
- **TypedArray 当 visited 时索引必须整数**：`nearestWalkable(小数格)` 会让 `Uint8Array[1.5]=1` 静默失效，BFS 队列无限增长；同步死循环会连 vitest 的 `it(timeout)` 都卡住，RED 要改用可终止的 manifestation（断言返回整数格）而不是靠超时。
- **重登认回掉落**：`Room.removePlayer` 清 `ownerId` 的同时把稳定凭据记到掉落的内部 `ownerToken`；join 时 `reclaimDrops(id, token)` 把同 token 的掉落指回新 playerId。只清 ownerId 没用——`loop.ts` 的 autoPickup 显式跳过无主掉落；`dropNet` 只重建公开字段，内部字段不进快照。
- **claim 不要超出可观测行为**：falsifier 两次抓到「修复了 NaN 但没达成声称的效果」——中值噪声的 alpha=0 是有意编码（不是 bug），清 ownerId 不等于自动拾取恢复。写 claim 时把「返回值有限」和「用户可见效果」分开。
- **`touchLayout` 退化布局**：垂直 room<=0 时行距必须保持严格正数，把整叠中心压进 `[r, viewH-r]` 带宽并逐颗错开；`rowPitch=0` 会让 `hitButton` 只命中第一颗。
- **既有测试可能钉住 bug**：本轮有两条先例——`socialIteration.test.ts` 断言「应战失败会删邀请」、`connection.test.ts` 把 `self:{}` 当合法快照。修这类缺陷时要改期望值/fixture，而不是删断言。
- **clone 交付顺序**：10 lane 各自提交后按提交时间顺序 cherry-pick 到 master，30 个提交零冲突；冲突高风险点是同一测试文件被多 lane 追加（本轮 `tests/sim.mob.test.ts` 两处追加也未冲突）。
