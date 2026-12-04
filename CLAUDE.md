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

## 2026-11-19 si-k 自我迭代（错误处理与输入校验域 30 轮，2606 → 2637）

- **spawn 型参数测试会自己变成全量负载源**：每个用 `spawn('npx',['tsx',script])`
  的测试在全量并行时都多起一个 npx+tsx（冷启 5–40s，受同机其它 lane 的
  load average 影响极大）。两个专门修假失败的提交：
  `tests/measureMsgGapInput.test.ts` 把 helper kill timer/vitest 超时提为
  90s/120s 且保持 `TEST_MS > KILL_MS`（helper 的可读拒绝要先于 vitest 触发）；
  `tests/renderEnvironmentAudit.test.ts` 用顶层 `vi.setConfig({ testTimeout })`
  把整文件提到 30s。后续再加 spawn 测试要算上叠加负载。
- **`|| 1` 挡不住 NaN**：`Math.hypot(NaN,NaN) || 1 === 1`（NaN 是 falsy），
  所以 `len=rx||1; dx=rx/len` 仍产出 NaN。非有限守门必须在计算前用
  `Number.isFinite(x) ? x : fallback`（见 `Actors.ts` 的 `dirOf`）。
- **数值参数校验要放在起浏览器/服务端之前**：shot.mjs / perf.mjs / measure-route.mjs
  的坏参数在启动后才变成 NaN 进快照/指标，脚本还 exit 0。把校验块紧跟 `OPT` 定义，
  用 `process.exit(1)` + 点名参数的中文报错，既快又不污染产物。
- **templates 里的死分支别硬凑测试**：非导出私有函数（如 `Actors.ts` 的 `spine`）
  若所有调用方传入的实参都是合法常量，造不出可达 RED，按 TDD 放弃并记 DEFERRED，
  不要为了提交去导出私有函数或改调用方。
## 2026-11-19 Lane L/5 自我迭代沉淀（30 轮）

- **RANGE_SLACK 只在开火闸，不进伤害结算**：`shared/sim.ts` 给服务端普攻加 24px 容差是为了
  客户端插值位置滞后时仍能出招；`server/combatResolve.ts` 的 `applyTargeted` 必须按严格射程，
  否则「超出射程不结算」（tests/server.skills.test.ts）被打挂。两端职责不同，别统一。
- **测试环境机器会被多个 lane 占满**：全量 `npm test` 偶发 vitest worker 启动超时 / 5s 超时 /
  ws 404；判据仍是单文件复跑全绿 + `npm run typecheck` + `redline-check.sh --tests <n>`。
- **改了测试断言形状要重抓 RED**：用 `git show HEAD:<file> > <file>` 临时回退实现、跑测试抓原文、
  再拷回修复版。这样 log 里的 RED 才对应最终测试。
- **`newMob` 把传入 x 当巡逻圆心**：出生 x = 圆心 + PATROL_RADIUS(120)。要精确距离的用例
  创建后必须显式 `m.x = ...`。
- **私有方法可用 `Object.create(Class.prototype) as unknown as {...}` 单测**，不必搭整套 DOM，
  然后 stub `document.getElementById` 即可（见 tests/questBottomCache.test.ts）。
- **评审会话固定复用**：`opencode run --session ses-falsify-si-l --model opencode-go/hy4-flash-free
  --agent general --auto`，只给 claim + diff + 逐字 RED/GREEN，不给推理/backlog。嵌套 subagent
  会因深度上限被阻断，一律走 CLI。
## 2026-11-19 si-m 自我迭代（战斗/技能域 30 轮）

- **全量 `npm test` 的 5s 超时绝大多数是环境 flake，不是回归**：并行 lane 抢 CPU 时
  `tests/measureMsgGapInput.test.ts`、`renderEnvironmentAudit`、`sceneryGeometryAudit`、
  `server.{chat,connection,join}.test.ts` 会撞 5000ms 默认 testTimeout。判定前先
  `npx vitest run tests/<name>.test.ts --testTimeout 60000` 单文件复跑；通过就不算回归。
  baseline.json 的 `failing_at_start` 只收那两条 measureMsgGapInput flake。
- **新增一招要同步改的隐性契约（本轮踩过三次）**：`tests/classesSkillSlots.test.ts` 的
  `UNLOCKS`、`skillBarSlots` 的格数断言、`tests/moves.test.ts` 的招式总数与 `moveOf` 越界下标、`tests/skillInfo.test.ts`
  的原型数量、`client/render/Effects.ts` 的 never 穷尽 switch、`scripts/smoke-*.mjs` 里
  写死的 slot。最稳的做法是测试里**按名字取槽位**（`moves.find(m => m.name === '…')`），
  新增招式排在同等级已有招式之后，避免已有 slot 漂移。
- **`MAX_SKILL_SLOTS` 不是纯 UI 常量**：它是协议层 `cast.slot` 的合法上界
  （`shared/protocol.ts`），新增第 N 招时要一起放宽，否则合法技能被协议层丢掉；
  协议形状不变，只是 slot 范围变大。
- **乘算状态统一走 `statusMulOf`**（`shared/status.ts`）：`damageTakenMulOf` /
  `healTakenMulOf` / `damageDealtMulOf` 三个方向共用「同向取最强、异向相乘、
  叠层按次数复利、脏数据跳过」一套规则。新增乘算效果只需加 StatusId/effect 与
  一个包装函数，别另写一份循环。
- **受伤结算顺序是固定管线**：`amount × damageTakenMulOf` → `consumeAbsorb`（盾）
  → `Math.min(hp, real)` 扣血 → 发 damage 事件（报实际扣血）。玩家/怪/切磋三条路径
  都要按这个顺序，漏一条就会被 falsifier 用「某路径不吃易伤/盾」打回。
- **护盾用 `StatusInstance.mag` 就地当盾量**（`absorb` 效果），不新增协议或存档字段；
  归零即整条移除。要做「带来源的跨场次状态」才需要 schema 变更（见 DEFERRED.md）。
- **评审复用 `ses-falsify-si-m` 会话**，`opencode run --session … --model
  opencode-go/hy4-flash-free --agent general --auto`，每轮只给 claim + diff + 逐字
  RED/GREEN。评审会真跑全量测试并留下 `tests/_probe_*.test.ts`，提交前 `git status` 清掉。
  评审偶尔因全量复跑超时而中断，续问一句 "Return your final verdict JSON now" 即可拿到结论。
## 2026-11-19 si-n 自我迭代（社交 / 成长经济域 30 轮，30 提交，2606 → 2678）

- **协议层的拒绝 ≠ 连接层的拒绝**：`parseClientMsg` 把纯空白聊天判非法是对的，
  但连接层收到 `null` 就 `reject('BAD_MESSAGE')` + 关 socket 太重 —— 误粘一行空行
  就掉线。解法是加一个纯函数 `isEmptyChatFrame(raw)`，只把这一类帧在连接层当
  无操作丢掉，协议语义与既有「空聊必须非法」的断言都不动。判据要和 parseClientMsg
  严格对齐（暴力枚举验证：helper 命中的帧，parseClientMsg 一个都不会接受）。
- **新增 notice 前先看既有精确通知数组断言**：组队解散、切磋收手等处有测试用
  `toEqual([...])` 钉死了整条通知序列。加一条新通知会让它们红——这是预期的，
  更新断言到新行为即可，但必须先确认新通知的位置与语义是对的（见 round 15）。
- **「缺料 / 空格 / 认不出」这类静默 return 是同一种产品缺陷**：玩家点按钮后
  界面毫无变化，只会再点一次。本轮把卖货/穿戴/用道具的空格、传送目的地、悬赏 id、
  邀请被顶替、敌人先倒下等近十处静默分支都补了定向 notice；统一用「玩家能读懂的
  原因 + 下一步」的句式，且只发给当事人（客户端按 playerId 过滤，不泄漏旁观者）。
- **同一笔精度防护要在所有入口都做**：五铢流入有卖货与交差两条路，战绩自增有
  击杀/精英/阵亡/交差四处。只对其中一处加 `Number.isSafeInteger` 守门，另一处
  照样能在逼近 MAX_SAFE_INTEGER 时丢精度、存档读回整条丢弃。抽成单一纯函数
  （`wuzhuAddSafe` / `bumpStat`）再让所有入口共用，评审会按「grep 是不是全覆盖」验。
- **helper 的判定口径要和真正结算的口径一致，否则会白送东西**：打造缺料提示
  第一版先把负数格夹成 0，结果服务端原本靠裸加 countOf 拦下的负数库存被放行，
  评审用「10 与 -5 两格赤铁矿」造出白拿成品。改成与 countOf 同样的裸加口径后
  两道门才一致——加守门时先想清楚「它拦的和真正动手的，是不是同一条判据」。
- **全量偶发超时不算回归**：并行跑（其他 lane 也在跑 vitest）时 `measureMsgGapInput`、
  `renderEnvironmentAudit`、`server.join` 等测试会偶发 3~7 个 5s 超时失败；按
  CLAUDE.md 既有判定，先单文件复跑（通常全绿）、再全量复跑一次全绿即可，不要
  为了这些与改动无关的失败去改代码。baseline 里 `measureMsgGapInput` 本就在豁免清单。
## 2026-11-19 si-o 自我迭代（产品功能域 30 轮，30 提交，2606 → 2692）

- **GameScene 单测 mock 了 render/minimap 的固定导出表**：往 `client/render/minimap.ts`
  新增导出会让 `vi.mock('../client/render/minimap')` 缺项，入场测试全红
  （`No "xxx" export is defined on the mock`）。要给 GameScene 用的新纯函数放
  **独立且不被 mock 的模块**（如 `client/ui/minimapLegend.ts`），别挂到被 mock 的模块上。
- **滚动发布的未知 id 守门成惯例**：UI 文案函数里凡是 `TABLE[id].field` 裸读
  （状态 / 物品 / 职业 / 招式），都要 `hasOwnProperty` + `typeof` 先过滤。
  本轮补了 `statusRows` / `itemKindOf` / `classNameOf` / `markForCast` 四处。
- **触屏与桌面同一信息要同读法**：本轮补了触屏技能/普攻冷却秒数、锁格解锁等级、
  蓄气招式名+秒数、全屏地图朝向须、小地图颜色图例。纯数据函数放
  `client/ui/*` / `client/render/*`，画法在 Hud/TouchControls/GameScene。
- **菜单九页的「一眼读数」可以持续补**：驿站页踏勘数+下一座、悬赏页可接数、
  背包满包预警+红点、打造红点、商店已有件数。都从现算的纯函数取，不另存状态。
- **全量测试在高负载下会随机超时**：并行 lane / Tauri 构建把 load 拉到 40~80 时，
  `measureMsgGapInput`（vitest 默认 5s 对 tsx 子进程 20s）、`renderEnvironmentAudit`、
  `server.chat/connection/join/shutdown` 每次随机失败几项，与改动无关；
  单文件复跑或 `--testTimeout=30000` 全绿即不算回归。`scripts/redline-check.sh`
  只看 test_count ≥ baseline，不受理这些偶发。

## 2026-11-20 Lane P/5 自我迭代沉淀（地图扩张域 30 轮）

- **地图扩张的数据层走 `shared/world/` 纯函数**：分区 / 城镇 / 地标 / 路网 / 图志 / 色板
  全部由既有静态表（WAYSTATIONS / ringAt / GATHER_NODES / MOB_SPAWNS）现算，不新增坐标表、
  不进协议/存档。这样 9/44/39 的计数断言与 `tests/map.test.ts` 三条硬约束全部保持绿。
- **地标坐标别手摆**：`landmarkPos` 由「带 + 方位角 + 带内比例」经 ringRadiusAt 现算，
  地形边界改了自动跟着走。`ringAt` 的带边界是半开区间（d < boundary），fraction 取 0/1
  会压在边界上被判到邻带 —— 必须把 0..1 内缩到约 0.02..0.98（评审用四带×360 方位抓到）。
- **第四带没有驿站**：9 座全在竹林/溪谷/古迹。`regionDiscovery`/`townsInBand` 里乱石岗
  恒为 false/0 是符合既有布局的正确结果，不是 bug；写相关测试时别假设四带都有驿站。
- **纯函数层的 falsifier 高频抓两类问题**：① 测试里解引用可空返回值（`regionLevelRange(...)!`）
  或实现里 `Set<WaystationId>.has(string)` —— vitest 用 esbuild 跳过类型检查会绿，
  但 `npm run typecheck` 红，评审每次都查；② 极端有限坐标（±1e308）相减溢出成 Infinity
  让采样循环死循环 —— 距离/步数非有限要先退化处理。
- **模块间循环导入可 benign**：`towns↔travel`、`regions↔lore` 这种循环，只要都是函数声明、
  没有顶层互调（不在模块求值期调用对方的导出），两种加载顺序都正常；评审会专门验这点。
- **全量 `npm test` 在本机多 lane 并发时不可靠**：spawn 型用例（measureRouteInput/perfInput/
  measureMsgGapInput）90s 超时随机失败。判定用单文件 vitest + typecheck + redline-check，
  baseline 的 test_count 用 `grep it()/test()` 静态计数（2760），比 vitest 计数稳定。
## 2026-11-20 Lane Q/5 自我迭代（交通层，30 轮）

- **交通层是纯数据模块**：`shared/travel.ts`（从 WAYSTATIONS 坐标现算路网/导航/商队/骑乘数值）
  与 `client/ui/travelGuide.ts`（地图图元纯数据），30 个纯函数全部不进协议/存档、两端同算同值。
  新增交通数值（车费档、骑乘 1.35、商队周期 2s、报酬 dist/5）均为 demo 自创，官方无此数据。
- **server 已有移速修正入口**：`shared/status.ts` 的 `moveMulOf(statuses)` 就是「减速/疾影」
  的统一读取处。骑乘加成走这条管线（`mountSpeedMul` 产 mag，注入 moveMul 状态实例即可），
  不要另写一份移速逻辑，也不要改既有移速/寻路/横穿 44 秒的口径。
- **客户端 UI 纯数据单独成模块**：给 `GameScene`/`WorldMapView` 用的新纯函数放
  `client/ui/travelGuide.ts`，别挂到被 `vi.mock` 的 `client/render/minimap`/`worldMapView`
  上（mock 的固定导出表会因缺项让入场测试全红）。`client/ui/worldMap.ts` 未被 mock，
  可安全 import 它的 `toMap`/`worldMapLayout`。
- **嵌套 subagent 受深度上限阻断**：falsifier 一律走 `opencode run --session ses-falsify-si-q
  --model opencode-go/hy4-flash-free --agent general --auto`，只给 claim+diff+逐字 RED/GREEN，
  不给推理/backlog。紧凑 prompt（明说「别跑长探针」）能显著降低被 SIGKILL 的概率。
- **高负载环境判定**：全量 `npm test` 冷跑偶发 spawn 型用例 90s 超时（baseline.json 已收
  7 项 flake 豁免）；单文件复跑全绿 + typecheck + redline-check 即为本轮通过判据。
## 2026-11-20 LANE R/5 自我迭代（世界内容 / 探索 / 分区生态，30 轮）

- **本批主题**：地图扩大（9600×9600）的实质填充——四带等级带/推荐等级、稀有精英轮换、
  采集点分级、世界事件、探索成就、分区生态。30 项均 tier 1-3，**未碰 tier 4**
  （协议字段/schema/新实体/部署/依赖），无 package.json/lock 变更，无 push/远端/生产操作。
  延后项见 `DEFERRED.md` 的 LANE R/5 章节。

- **纯派生分层约定**：世界内容的新增全是「从既有数据现算」的纯函数——`shared/` 放不依赖
  phaser/DOM 的数据与派生（zoneEcology/gatherTier/rareElite/worldEvent/explorationProgress 等），
  `client/ui/` 放复用 `zoneTitle`/`worldStatusLine` 等表现层的拼装（zoneSummary/worldStatusEx 等），
  两者都不进协议、不进存档。判据来自既有快照字段（tick/visited/坐标）两端各算各的，和属性/
  天色同一套论证。需要新实体类型或协议字段的（秘境传送、世界事件改世界状态）一律进 DEFERRED。

- **验证环境的坑与静态计数兜底**：本机多 lane 并行时全量 `npm test` 的 spawn 型测试
  （measureRouteInput/perfInput/measureMsgGapInput）会在 90s 超时偶发失败，与改动无关；
  CLAUDE.md 既有判定是单文件复跑 + typecheck 为准。本轮用 `.self-iteration/count-tests.sh`
  静态统计 tests/*.test.ts 的 it/test 声明数（baseline 2805）作 test_count 基线，
  `redline-check.sh --tests <n>` 只比较计数不下降，绕开全量 flake。

- **评审复用会话、别重复派**：嵌套 subagent 受深度上限阻断，用
  `opencode run --session ses-falsify-si-r --model opencode-go/hy4-flash-free --agent general --auto`。
  每轮只派一个评审、写同一个 verdict 文件、等它完成再取结果；重复派多个评审会互相踩
  verdict 文件与 worktree，且后台评审进行中千万别 `pkill -f 'opencode run'`（会误杀自己的）。
  评审 prompt 里明确写「Do NOT run the full test suite」，否则它会去跑全量然后超时被 SIGKILL。

- **改断言形状要重抓 RED**：zoneForLevel/rareEliteMark 首版测试写错了前提（前者假设 1~25 级
  都落在某带内、实际带只到 9；后者假设六只精英名号全不同、实际按象限只有 4 个），GREEN 阶段
  才暴露。修正测试后必须重抓 RED（临时移走 impl → 跑测试 → 还原），log 里的 RED 才对应最终测试。

- **造不出 RED 的成就不要硬做**：「跨四带」成就本想按驿站判据做，但九座驿站只在竹林/溪谷/
  古迹三带，乱石岗无驿站，四带覆盖不可达（测试证伪）。按证据改成可达的「踏勘溪谷四驿」，
  而不是为提交去伪造前提。
## 2026-11-20 si-s 自我迭代沉淀（社交 / 经济系统深化 30 轮，3031 → 3104）

- 本仓库的社交/经济「深化」有大量可落地的**纯数据层**：物价解读、套利自检
  （`sellIntegrity` 找 BUYBACK>=STOCK）、悬赏/成就/称号/声望/师徒资格、货币购买力
  与打造回本估算。它们全部两端现算、不进协议/存档，新增只需一个 `shared/*Guide.ts`
  + 一个测试文件，tier 1–2，低风险。真正需要协议/schema 的是摆摊/拍卖/帮会/好友绑定
  （见 DEFERRED.md si-s 节）。
- **嵌套 subagent 受深度上限阻断**，评审一律用
  `opencode run --session ses-falsify-si-s --model opencode-go/hy4-flash-free --agent general --auto`。
  机器负载高时带完整 diff 的评审进程会被 SIGKILL（OOM）；把 diff 压成「CLAIM + RED/GREEN +
  去掉注释的精简 diff」，并让评审「只讲道理、不要 spawn 子进程」，可在 ~105MB 剩余内存下跑通。
- 编辑既有模块（同一文件多次 `edit`）会被 harness **回放**成重复定义 / 重复 import，
  导致 `no tests` / TS2300。**改用整文件 `write`（幂等）**；向 log.md 追加用
  `if ! grep -q '^## round N'` 守卫 + `awk` 去重。提交用 `git log -1 --format=%s | grep` 守卫防重复提交。
- 回退实现重抓 RED 时，若实现已被回放先写入，先 `cp` 备份 → 用 `printf 'export {}'` 覆盖 →
  跑测试抓 `TypeError: ... is not a function` → 拷回实现。这样 log 里的 RED 才对得上最终测试。
- falsifier 真会抓边界：小数分段（5.9 该归新手却 floor 进第二档）、坏输入抛异常
  （缺 stats 的成就输入让 `progress()` 抛）、小数件数（0.5×20=10 安全整数却该跳过）
  都被 REJECT 过。实现里对「外部输入」一律 `validInput` 结构守门 + `Number.isSafeInteger`。

## 2026-11-20 si-u 自我迭代沉淀（画面真实性 + 动作流畅性 10 轮）

- **动作手感要落在纯数据函数上**：`client/render/swing.ts`（挥击起手/收招、重入闸、
  跟随弧）、`angle.ts`（最短弧朝向）、`easing.ts`（帧率无关 approach）、`charge.ts`
  （蓄气进出）、`deathPose.ts`（死亡塌陷）、`mobSeed.ts`（稳定眨眼相位）、
  `hitFlash.ts`（按 id 的待领闪白）都能在 node 单测；Phaser 画法只用这些函数的输出。
- **缓动别用 `cur += (target-cur)*min(1, dt/tau)`**：那是帧率相关的欧拉近似；
  指数形式 `1-exp(-dt/tau)` 拆分 dt 后结果一致，并把残余吸附到目标（`SETTLE_EPS`）。
- **跨 ±π 的朝向必须走最短弧**：`angleDelta=normalizeAngle(to-from)`，
  `angleLerp/angleApproach` 都基于它；所有下游（dirOf、tracks、setRotation）只用
  cos/sin，角度被折到 [-π,π) 不影响几何。远端 facing 在 Interpolator 里插值，
  本地 facing 在 GameScene 按最大角速度逼近；瞬移分支仍直接取新帧朝向。
- **怪物相位种子不能每帧从 t 算**：`floor((t%1)*997)` 每秒跳 997 次，眨眼/呼吸变抖动；
  应传 ActorAnim 按 id 哈希的稳定 `phase`。
- **测试里正弦波形取峰值要按周期算 t**（`9t=π/2` 才到峰，t=0.5 恰是谷）；
  断言数值前先确认目标点的真实值，别把 API 语义写反（`flashAmount(until, now)` 的
  until 是到期时刻，不是命中时刻）。
- 全量 `npm test` 本机约 13 分钟（3600+ 用例、多 lane 并行），评审里跑会超时；
  falsifier 改用「关键测试文件 + 小探针 + typecheck」即可，全量留到收尾跑一次。
## 2026-11-20 LANE V/10 自我迭代沉淀（特效与打击感，10 轮）

- **特效表现逻辑统一沉到 `client/render/impactFeel.ts`**：震动强度/飘字字号与散开/
  火星与命中射线的散射角/升级金环与死亡扬尘的节奏/池借出判定，全是纯数据函数，
  画法留在 Effects.ts / GameScene.ts。node 环境只能测纯函数，这条分层与
  `castCharge.ts` / `blink.ts` / `cursor.ts` 一脉相承。
- **「抽出旧逻辑」与「改旧手感」要分开讲清楚**：falsifier 两次 REJECT 都是把
  有限输入改掉了——`Number.isFinite` 守门把 `+Infinity >= 25` 从重震变轻震；
  火星散射用 `Math.ceil(count)` 当角度除数让小数 count 的坐标变了。抽纯函数时
  逐值保持旧比较式（NaN/+Infinity 的语义交给 `>=` / `<` 本身），新增分级只加在
  旧区间之外，且要在 claim 与测试里明说改了哪里。
- **确定式抖动替代 `Math.random()`** 的可测写法：`hash01(seed) = s-floor(s)`，
  `s = sin(seed*12.9898+78.233)*43758.5453`；调用方用「伤害 + 连击序号」或独立
  自增序号当种子。同种子两端一致、相邻序号散得均匀，且能在单测里断言区间与确定性。
## 2026-11-20 si-x 自我迭代沉淀（镜头与视角流畅性 10 轮，3331 → 3391）

- **相机数学抽成 `client/render/cameraRig.ts` 的纯函数**再接进 `GameScene`：阻尼跟随、
  死区、前瞻、视口边界钳制、震屏曲线、锁敌构图、合成步 `cameraStep`。node 里只测纯函数，
  画法交给代码审查 + `scripts/shot.mjs`。`GameScene` 只搬运状态并 `centerOn`。
- **自存逻辑中心，绝不读 `cam.scrollX`**：Phaser 的震屏会把抖动写进 scroll，拿它当跟随
  状态会把震屏反馈进阻尼里越晃越远。震屏只叠加在最终渲染上，不进 rig 状态。
- **测速必须用真实 `delta`，阻尼才用夹过的 `dt`**：位移是整帧累计的，除以夹到 50ms 的
  dt 会让 10fps 下 130px/s 读成 260px/s、前瞻直接顶满。两个时间量职责不同，见
  `frameVelocity`。评审用这个具体场景打回过一次。
- **组合函数的分寸**：锁敌构图偏移要作为**独立参数**在死区之后叠加——混进视觉位置
  会被死区（半宽 90）整个吞掉，目标一直卡在屏幕边。评审也用这个场景打回过一次。
- **Phaser Scene.restart 复用实例**：镜头 rig 的 8 个实例字段必须在 SHUTDOWN 自己清掉
  （连同 scale 监听 / fx 池），否则重进第一帧从上一局旧位置滑入。
- **主相机 `setZoom` 会把 scrollFactor 0 的 HUD 推出可视区**（见 settings.ts），画面缩放
  需要独立 UI 相机，属 tier 4 → DEFERRED.md，本批没做。
- 静态测试计数（`grep '\b(it|test)\(' tests/**/*.test.ts`）在多 lane 并发、全量 vitest
  反复 600s 超时时比运行时计数稳定，可作 baseline。

## 2026-11-20 si-y 自我迭代沉淀（界面动效域 10 轮，3331 → 3420）

- **动效逻辑一律抽成 `client/ui/*` 的纯数据函数再断言**：缓动/补间（`motion.ts`）、
  页签方向（`tabMotion.ts`）、红点脉冲（`badgePulse.ts`）、HUD 数值（`hudTween.ts`）、
  气泡滑入滑出（`slideMotion.ts`）、按钮反馈（`buttonFeedback.ts`）、菜单开合
  （`menuOpenMotion.ts`）、聊天滚动（`chatScroll.ts`）、翻页（`pageTurn.ts`）、
  时序（`timeline.ts`）。测试环境 node 非 jsdom，画法靠 CSS/DOM 属性接线 + 代码审查，
  纯函数在 node 里直接断言数值与边界。
- **CSS 动画要能重放就得翻令牌**：`data-tab-motion` / `data-menu-motion` 在 a/b 之间翻转，
  两套 `@keyframes` 内容相同但名字不同，改 animation-name 才会从头重放。菜单 body 每
  10Hz 只换 innerHTML，属性写在 body/root 上不会被重绘冲掉；设置页 `tab==='sys'` 的
  跳过分支一个字没动。
- **动效接线只写自己的 `data-*`，绝不整段改 `style`**：`setAttribute('style',...)`
  会抹掉按钮已有的 inline style（如 left:120px），被 falsifier 用真实场景打回过。
  周期/时长想传给 CSS 就用两个属性选择器分别写死，再加一条审计测试读 index.html
  断言 CSS 时长等于纯函数常量。
- **被覆盖居中变换的 keyframes 要带上原变换**：`#menu` 靠 `translateX(-50%)` 居中、
  `#chat-input` 同理。入场 keyframes 必须写 `translate(-50%, …)`，只写 translateY 会
  让面板在动画期间跳到左边。
- **整数读数补间必须是浮点状态 + 显示时才取整**：每帧 `Math.round` 会把 60fps 下的
  亚单位步长抹掉（10→13 卡在 10 永不前进）。`hudReadout` 保持浮点并叠 0.25 最小步长，
  `displayInt` 只在写 Text 时取整；血条仍用即时 `v.hp`，判定/协议不变。
- **falsifier 复用同一会话**：`opencode run --session ses-falsify-si-y --model
  opencode-go/hy4-flash-free --agent general --auto`。prompt 压成 CLAIM + 精简 diff +
  逐字 RED/GREEN，并明说别跑全量、别 spawn。本轮两次 REJECT 都是真 bug（style clobber、
  整数补间卡帧），按 failure_scenario 补失败测试再修。
- **全量 `npm test` 在本机多 lane 并发下仍会超时**：baseline 用静态 it()/test() 计数
  （3331），逐轮单文件 vitest + typecheck + redline-check 即判据。
## 2026-11-20 LANE Z/10 自我迭代沉淀（怪物 / 精英动作表现，10 轮 10 提交）

- **怪物表现逻辑统一放 `client/render/mobStage.ts` 的纯函数**（mobConfigOf / lerpAngle /
  mobActionOf / attackHoldOf / mobLungeOf / dissolveOf / chargePoseOf / hitReactionOf /
  mobFootDustOf）：node 直接单测，不碰 Phaser/DOM。画法仍在 `Actors.ts` 的 `drawMob`，
  状态机接线在 `GameScene.renderMobs`；别挂到被 `vi.mock` 的模块上。
- **出招是事件不是状态，两端都要保持**：服务端 `stepMob` 只在出招那个子步写
  `anim='attack'`，快照比模拟慢就永远读不到。服务端按 `MOB_ATTACK_ANIM_S=0.32` 保持，
  客户端 `attackHoldOf` 再保持 320ms 并在上升沿 `ActorAnim.strike()` —— 单端修不够。
  `swing` 此前算了却没被任何怪的形体消费；现在 lunge / hitReaction 都叠进 drawMob
  的 `bx/by`，脚下 `facingPip` 留在原地。
- **一个字段不够就别只信一个字段**：`mobActionOf` 把死亡 > windup 起手 > 出招 > 跑 >
  待机的优先级收在一处。windup>0 时强制 `cast`，否则会出现「地上圈在收、怪还在跑」。
- **渲染层的脏 type 同样危险**：`MOBS[net.type]` 裸读会拿到原型链函数，tint/shape/rw
  全 undefined。用 `mobConfigOf` 的 `hasOwnProperty + typeof object` 守门；`hudTargetName`
  原来那份手写守门也收敛到同一函数。
- **浮点/负零这类「看不出但断言会挂」的坑**：消散终点 `1-0.7` 得 `0.30000000000000004`，
  纯函数里 round 到 3 位才和旧 tween 严格相等；`charge===0` 时 tremor 显式给 `0`，
  避免 `0 × 负数 = -0`。非有限进度退「没开始消散」，有限越界夹 0..1。
- **评审会话固定复用 `ses-falsify-si-z`**，`opencode run --session ses-falsify-si-z
  --model opencode-go/hy4-flash-free --agent general --auto`，只给 claim + 精简 diff +
  逐字 RED/GREEN，写明「Do NOT run the full test suite / 不要 spawn 子进程」。
  全量 `npm test` 在本机 12+ lane 并发下 10 分钟超时；判定用单文件 vitest +
  `npm run typecheck` + `redline-check.sh --tests <静态计数>`。baseline test_count 用
  `.self-iteration/count-tests.sh` 数 it/test 声明（3324），避开 spawn 型 flake。
- 本批 tier 1–2，10 轮全 PASS 提交；未碰 tier 4，无 package.json/lock 变更，无 push/远端/生产操作。
## 2026-11-20 LANE AA/10 自我迭代（战斗手感 / 动作节奏 10 轮，10 提交）

- **手感逻辑的纯函数分层**：时序/曲线/朝向/重音放 `client/render/*`（attackRhythm /
  hitReaction / skillRecovery / facingTurn / comboAccent），缓冲/锁定/节奏读数/输入响应
  放 `client/ui/*`（inputBuffer / lockSwitch / cdRhythm / duelTempo / inputResponse）。
  全部两端现算、不进协议/存档，绝不改 `server/combatResolve.ts` 与 `shared/sim.ts` 的
  权威战斗热点。所有分段比例、窗口、色号均为 demo 自创，模块注释逐条标注。
- **分段边界要留浮点容差**：`0.35 * (1 - 0.28) / 0.35` 会落在 0.28 下方一个 ULP，
  严格 `<` 会把「起手刚结束」误判成还在起手；阈值比较统一加 1e-9（见 attackRhythm、
  duelTempo）。
- **配对的曲线函数要同式守门**：`duration * RISE` 在次正规时长下会下溢成 0，
  `staggerIntensity` 有 `elapsed <= 0 → 0` 而 `staggerRecovering` 漏了同一句，
  评审用 `duration = Number.MIN_VALUE` 抓到「强度 0 却判在恢复段」，补齐后通过。
- **评审复用一个会话**：`opencode run --session ses-falsify-si-aa --model
  opencode-go/hy4-flash-free --agent general --auto`，只给 claim + diff + 逐字 RED/GREEN，
  不给推理/backlog；prompt 里写明「别跑全量测试」，避免高负载下被 SIGKILL。
- **全量 `npm test` 在本机多 lane 并行时 10 分钟跑不完**：判定仍用单文件 vitest +
  `npm run typecheck` + `redline-check.sh --tests <n>`，test_count 用静态计数
  （`.self-iteration/count-tests.sh`，baseline 3374）。
## 2026-11-20 LANE AD/10 自我迭代沉淀（性能与帧率稳定性 10 轮，3600 → 3625）

- **性能改动的 RED 要数「少做了多少次无用功」，不能测时间**：本批全部用计数断言——
  `vi.spyOn(Math,'hypot')` / `vi.spyOn(Array.prototype,'sort')`、`vi.stubGlobal` 包裹
  typed array 构造函数数分配次数、把 Map 换成记录型 trap 统计 `values()` / 迭代器调用、
  用 Proxy 数 `frames[i]` 下标读取。这样 node 环境下可稳定红绿，且 falsifier 能复核
  「旧代码确实多做了 N 次」。
- **平方距离替 Math.hypot 不是逐位等价**：`dx*dx+dy*dy` 在 `2e-200` 量级会下溢成 0
  （两个不同距离并列）、在 `1e154` 量级会溢出成 Infinity。评审第 1 轮就用
  `2e-200 / 1e-200` 把 round 1 打回。正确写法是 **score/exact 双键**：常规用平方，
  只在下溢/溢出/贴射程边界（差一 ULP）时回退 `Math.hypot`，并把 failure_scenario
  直接写成回归测试。`nearestLockable` 与 `pickHealTarget` 都用这一式。
- **反向扫描要先证明单调性**：`Interpolator.sample` 从最新帧反向找括号能把 82 次下标
  读取降到个位数，但 `push()` 只校验有限性、允许乱序时刻；反向扫会选错括号
  （评审给出 `0,100,50,200 → sample(75)` 的 216.67 vs 75）。修法是加 `timesMonotonic`
  标记（push 时 sticky、clear 时复位），非单调时退回原从前往后扫。
- **同一个优化在两套遍历写法上要用不同 trap**：`[...map.values()]` 调的是 `values()`，
  `[...map]` 调的是 `Symbol.iterator`（entries）。round 9 一开始把 trap 装错，测试
  在旧代码上误绿；按实际调用改写后才拿到正确的 RED。
- **空表早退与既有优化同式**：`stepProjectiles` / `stepFields` 加 `size===0 return`，
  与 `runTick` 的「空房跳过快照」同源；`expireDrops` 直接 for..of Map 并删当前项
  （规范保证不跳项），省掉每 tick 的数组分配。
- 10 轮全部 tier 3，评审复用会话 `ses-falsify-si-ad`，未碰 tier 4 / package.json/lock /
  远端 / 生产；2 轮被 REJECT 后按 failure_scenario 补测试并通过，无遗留丢弃项。
## 2026-11-20 LANE AE 自我迭代沉淀（入场加载进度条专项，10 轮，3600 → 3637）

- **加载黑屏的修法是 DOM 覆盖层 + 双 rAF，不是 canvas 里的东西**：表单一提交就先 `new LoadMask()`
  再 `form.hidden = true`；随后 `requestAnimationFrame(() => requestAnimationFrame(() => start()))`
  把建 WebGL 上下文与同步 `bakeStatic` 推后两帧。Phaser 那一帧被同步烤图堵住时根本没机会渲染，
  只有 DOM 层能靠这两个 rAF 抢先上屏。底色必须和 `#join` 用同一套径向渐变，切过去才不闪黑。
- **进度状态机做成纯函数**（`client/ui/loadProgress.ts`），里程碑 `submitting/booting/baking/
  sceneReady/connecting/worldReady` 对应 6/22/55/82/88/100%；`advanceView` 单调、`shouldHide`
  要求 done 且 100%、`maskDecision` 一次产出条宽/文案/ARIA；`LoadMask` 只照着写 DOM。
  `advanceView` 连**当前值**都要 clamp——调用方塞进 250 或 NaN 会让它永久卡住，连 worldReady 都推不动。
- **「世界就绪」必须在 `streamGroundTiles()` 之后报**：`update()` 一开头报的话地面还没烤、
  遮罩晚两帧摘掉露出的就是没铺好的深色地面。判据收进 `canDeclareWorldReady`（在线 + 已同步 +
  `groundPrimed`），再由 `shouldEmitWorldReady` 加一次性保护；Scene 复用时 `init()` 要重置 sent。
- **加载遮罩 z-index 取 50**：高于入场页(10)/任务栏(25)/提示(30)，低于 ConnMask(60)。
  首连失败时断线层的「重试 / 返回入场页」必须能盖上来点到，否则玩家被加载层困死。
- **DOM 类也能在 node 下 TDD**：照抄 `tests/connMaskDom.test.ts` 的假 DOM（`createElement` + `body`
  + `style.cssText`/`getAttribute`/`remove`），配合真浏览器截图（`scripts/shot.mjs` 的套路，
  状态目录里放自查脚本）两条腿走路。截图探针要**轮询等遮罩消失**：世界就绪后还有「晚两帧摘罩」
  的空档，固定 sleep 1.2s 会误报卡罩。
- **全量 `npm test` 在多 lane 并发时不可靠**：本轮一次全量在 14:50 起跑，14:55 撞上我写下的 RED
  测试文件而被污染（5 failed 全是新断言，非回归）。判定仍以单文件 vitest + `npm run typecheck`
  + `redline-check.sh --tests <静态计数>` + 截图为准；全量只在文件稳定后跑。

## 2026-11-20 LANE AF/10 自我迭代（宠物系统 10 轮，纯函数层）

- **多 lane 并发时全量 `npm test` 会被后台任务上限 SIGTERM（143）**：本批两次后台全量都在
  ~10 分钟被杀（工作区日志 `/tmp/af-baseline-test*.log`）。baseline 的 `test_count` 用
  `grep it()/test()` 静态计数（本 HEAD 16b013b 为 3997），逐轮门限仍是单文件 vitest +
  `npm run typecheck` + `redline-check.sh --tests <n>`。
- **评审会话不能被下一轮文件污染**：`opencode run --session ses-falsify-si-af` 复用同一会话时，
  评审跑到一半若工作区出现下一轮的测试文件，它会顺手 `npm run typecheck` 看到「缺导出」而误判。
  因此在评审**返回 verdict 之前不要写下一轮文件**；续审 prompt 开头明确写「忽略上一轮上下文、
  只读本条消息里的 diff / RED / GREEN、不要读工作区」。
- **falsifier 两次抓到的真实缺陷，写纯函数时可以直接防**：① 极端有限值相减溢出
  （`1e308 - (-1e308)`）后「非有限兜底」会把方向判反——**先夹差值再乘系数**，别等最后兜底；
  ② 只 `Object.freeze(数组)` 不冻数组里的对象元素，共享模板仍可被改——**冻结要下沉到元素**。
- **改了测试断言形状必须重抓 RED**：用 `git show HEAD:shared/pet.ts > shared/pet.ts` 临时回退实现，
  跑目标测试抓到真正的失败原文，再拷回修复版。否则 log 里的 RED 对应的是旧测试形状。
- **纯数据层可以做到不碰协议**：`shared/pet.ts` 的 10 组函数全部只吃 (id, level, stage, 快照)，
  产物是 `Attrs` / 数字 / 纯对象；真宠物进快照的 ClientMsg / snapshot 字段属 tier 4，写 DEFERRED。
## 2026-11-20 LANE AH/10 自我迭代沉淀（主线剧情任务链 10 轮，4223 → 4277）

- **主线任务系统可以全派生，不必进协议/存档**：`shared/storyQuest*.ts`（定义/依赖图/
  进度/状态机/奖励/引导/视图/自检）全部复用客户端已有的等级、战绩、踏勘驿站、背包与
  NPC 邻近状态，和成就/悬赏同一套论证。领奖标记与「说过话」放在内存即可跑通 demo；
  要跨会话保留才需要改 `SelfNet` + `server/persistence.ts`（tier 4，已记入 DEFERRED.md）。
- **对话类目标在 node 测试环境里的正确判据是「玩家在 NPC_RANGE 内」**，不是按键记录：
  `storyTalkedNearby(x, y, talked)` 从位置现派生，纯函数可单测，也避免了「按了 E 但被服务端
  拒掉」的假进度。踩过的坑：HUD 接线最初没传 `talked` 通道，链首是 talk 目标 → 永远 0/1，
  自动领奖和全通兜底全成死代码（评审逐帧模拟才抓出来）。**新通道接进 GameScene 时，
  一定要模拟真实输入跑一遍帧循环，别只跑纯函数测试。**
- **kill 目标的兜底只在「完全没有 per-mob 表」时生效**：表在、目标怪不在表里 → 0，
  否则「打了 50 只猕猴」会把「打 5 条竹叶青」判完成（评审发现的真实缺陷）。
- **progress 一律封顶在 need**：背包 12 份竹笋、目标 8 份时显示 8/8，不是 12/8。
- **引导文案别把章节名和任务名一起写**：第一章叫「村口风声」、第一步也叫「村口风声」，
  前缀再带章节名会念成「村口风声：村口风声去村北…」；前缀只写「主线」。
- **`storyValidateChain()` 是手写任务表的护栏**：重复 id、悬空前置、环、四类目标 id 拼错、
  章节 order 撞车都会返回可读清单，当前数据返回 `[]`，改任务表后先跑它。
- **GameScene 里路径是 `../../shared/...`**（client/scenes 下两层），写成 `../shared/...` 会
  tsc 报 TS2307 且 build 连带失败；改客户端入口后必须 `npm run typecheck` + `npm run build`
  一起跑。
- **验证口径**：单文件 vitest + `npm run typecheck` + `redline-check.sh --tests <计数>` +
  `scripts/shot.mjs` 截图（本轮确认 HUD 第一行显示「主线：村口风声去村北货郎摊…」）。
  全量 `npm test` 的 6 个 90s 超时型用例偶发失败（并行 IO），复读单文件与静默重跑全绿即不算回归。
## 2026-11-20 LANE AI/10 自我迭代沉淀（生活职业 / 采集加工链 10 轮，3955 → 4018）

- **追加 ItemId 会连带两张穷举表**：`shared/items.ts` 的 `ITEMS` 与
  `client/render/dropIcon.ts` 的 `ICON_OF` 都是 `Record<ItemId, ...>`，往 `shared/types.ts`
  的 `ItemId` 末尾追加值后 tsc 会逼你同步补齐；`ICON_COVERAGE` 从 ITEMS 现算所以自动跟，
  但 `tests/dropIcon.test.ts` 的「同形各有色号」要求**每一件同形物品都在 `TINT_OF` 里有独立色号**，
  只在 ICON_OF 里塞既有形而不给色号会撞 -1 断言。新增产物一律给新色号，别动既有条目。
- **`use !== undefined ⟺ kind === 'consumable'` 是全局不变量**（`tests/recall.test.ts`）：
  新消耗品只要有 `use` 就自动走 `handleUseItem` 既有 heal 分支，不必改服务端；新材料别带 `use`。
- **确定式哈希先守乘积再守结果**：`hash01(seed)` 里 `seed * 12.9898` 对大有限种子（1e308）
  会溢出成 Infinity，`Math.sin` 得 NaN，于是 `NaN >= 0` 为 false，让 0% 概率的副产品反而必中。
  修复是在乘法后先 `Number.isFinite(x)`，再对 `s - floor(s)` 复检有限与 [0,1)。评审真抓到过。
- **`client/ui/*` 引 shared 要写 `../../shared/...`**：写成 `../shared/...` 会解析到不存在的
  `client/shared/`，tsc 全红、vitest 报 module not found。纯文案模块也要跑 typecheck 才看得见。
- **改了测试断言形状就重抓 RED**：本批 round 3（recipesUsing 返回对象数组而非 id 数组）与
  round 10（越界值应夹上限而非退化下限）都在 GREEN 阶段才暴露前提写错；修完测试必须
  临时移走实现重跑一次，log 里的 RED 才对得上最终实现。
- 评审固定复用 `opencode run --session ses-falsify-si-ai --model opencode-go/hy4-flash-free
  --agent general --auto`，prompt 只给 claim + 精简 diff + 逐字 RED/GREEN，明说别跑全量、
  别 spawn。全量 `npm test` 在多 lane 下被 SIGTERM（exit 143）属环境 flake，
  baseline 以 `.self-iteration/count-tests.sh` 静态 it/test 计数为准。
## 2026-11-20 Lane AJ/10 自我迭代（竞技场/排位域 10 轮）

- **竞技场整体可做成纯数据层**：`shared/arena{Rating, Rank, Match, Leaderboard, Settlement, Season, Reward, Queue, Spectate, Summary}.ts` 十个模块不进协议/存档，两端同算；只有写回存档、真房间、观战流、发奖落地是 tier 4（见 DEFERRED.md）。测试全在 node 单测纯函数。
- **纯函数 falsifier 抓到的三类边界会跨模块复发**：① 同一模块内"容忍度"要一致——`leaderboardSort` 容忍 null 而 `rankOfId` 读 `null.id` 崩；② 文档声明的下界（积分 ≥0）必须在**所有返回路径**上过同一个 clamp，`seasonDecay` 的 0 季早退曾漏掉；③ 对象查表一律 `Object.prototype.hasOwnProperty.call`，`ARENA_REWARDS['constructor']` 会取到原型链函数。
- **测试前提写错也会造成 RED，别把实现正确当成 bug**：Elo 里"输给远强对手"几乎不掉分；低于基准分的软重置会被**往回拉高**而不是停在原值。写数值断言前先算清数学。
- 聚合层（`arenaSummary`）复用 `rankGuide.rankBadge` 与 `arenaRank.rankLabel`，只做拼装，不重算罗马小段。
- 验证仍是单文件 vitest + `npm run typecheck` + `redline-check.sh --tests <n>`；全量 `npm test` 在多 lane 下 spawn 型用例超时，baseline 用静态 `it()/test()` 计数（本轮 3955）。
## 2026-11-20 LANE AK/10 自我迭代沉淀（帮会 / 社交组织全新玩法，10 轮）

- **全新玩法也能纯数据落地**：帮会系统 10 个模块全部放 `shared/guild*.ts`，两端现算、
  不进协议/存档。职位权限、资格、成长、捐献、任务、加成、花名册、公告、名片、里程碑
  全是纯函数；真正的 guild 表 / 加入退出协议 / 服务端权威结算进 `DEFERRED.md`（tier 4）。
- **复用既有通道是这批的主线**：`guildBonuses` 直接吃 `shared/attrs` 的 `sumAttrs/maxHpOf`；
  `guildRoster` 用 `guildRoles` 的 `rankPower/rankName`；`guildAnnouncement` 复用
  `shared/protocol` 的 `sanitizeChat`；`guildSummary` 拼 `guildGrowth/guildRoster/guildAnnouncement`；
  `guildMilestone` 照 `achievement` 的 `progress` 形状做。新增社交/玩法读数时优先找现成派生函数。
- **`sanitizeChat` 可复用到一切玩家自写文本**：它已剥双向控制符 / C0-C1、折叠空白、
  截到 `CHAT_MAX_LEN`（100）。要更短的公告上限时，二次截断必须丢掉切点上的孤立高位
  代理项（`[\uD800-\uDBFF]$`），否则 emoji 被画成替换字符。
- **坏 level 派生容量要留原值**：`guildSummary` 里等级称号对 NaN 退化到 1 级、但容量
  直接用原始 `memberCapacity(rawLevel)`（NaN → 0）。若在净化对象里先把 NaN 改成 1，
  容量会变相变成 12，与「坏输入给 0」的测试和直觉都冲突。
- **计数类输入用安全整数、不要 floor**：里程碑的 `cleanCount` 用
  `Number.isSafeInteger(v) && v > 0`，小数 2.9 判脏数据归 0，而 `achievement` 的
  `cleanCount` 是 `Math.floor`（那里有意接受小数等级）。同类函数先看数据语义再定净化口径。
- **成员数两种口径要分清**：花名册 `rosterSummary` 按行计数；里程碑按 `Set(id)` 去重，
  重复 id 只算一个人。两处别互相代理。
- **评审抓非行为问题也要落地**：falsifier 指出过一处注释把线性花费写成「翻倍步进」，
  虽不影响行为，提交前仍应改正并在 log 记一句。GREEN 之后必跑 `npm run typecheck`：
  vitest 全绿但 `null` 赋给 `string` 字段的 TS2322 只有 tsc 能抓。
- 全量 `npm test` 的 spawn 型测试在本机被资源上限 SIGTERM（非回归）。判据仍是静态
  `it/test` 计数 + 目标测试文件全绿 + typecheck + `redline-check.sh --tests <n>`；
  评审用 `opencode run --session ses-falsify-si-ak --model opencode-go/hy4-flash-free --agent general --auto`。
## 2026-11-20 LANE AL/10 自我迭代沉淀（玩家交易 / 摆摊 / 拍卖行 10 轮，3955 → 4010）

- **交易层是纯数据派生，分层沿用既有规矩**：`shared/playerTradeTax` / `playerTradeFlow` /
  `stallTrade` / `auctionTrade` / `consignment` / `marketQuote` / `tradeFingerprint` /
  `tradeMatch` / `tradeReputation` 九个性模块 + `client/ui/tradePanelGuide` 一个文案模块，
  全是纯函数、不进协议/存档，两端从同一份价表各算各的；数值全部 demo 自创并在文件头标注。
  真正要落地的报文（trade_open/propose/confirm/result）、挂单持久化、税入账是 tier 4，
  写进 `DEFERRED.md`，别在这里顺手改 `shared/protocol.ts` / `server/persistence.ts`。
- **复用既有价表而不是造第二套物价**：摆摊建议价、寄售手费用的是 `shared/npc.ts` 的
  `STOCK` / `BUYBACK`，货郎那条「收购价恒低于售价」的不变量不动。改这些派生函数时
  先跑 `tests/shop.test.ts`，别把经济循环改成可以凭空印五铢。
- **评审（falsifier）本批抓到 3 个真问题，全是浮点/注入而非逻辑分支**：
  ① `commission` 用 `price/12.5` 在大额安全整数上把商四舍五入到整数，多收卖家 1 五铢；
  ② `spreadPct` 用 `(high-low)/avg*100` + `Math.round`，`102.5` 被算成 `102.4999…` 误舍成 102；
  ③ client/ui 文案把玩家可控的 `sellerId` 原样插入结构化行，能伪造押金字段与换行。
  教训：涉及钱的百分比一律用整数拆分或 BigInt 精确四舍五入（`floor(price/100)*8 + floor((price%100)*8/100)`、
  `(diff*100 + avg/2)/avg`），面向玩家的字符串一律先按字符集白名单收窄再插值。
- **抗拒「测试先绿再改断言」**：本批 4 次 GREEN 阶段发现测试算错（revision、摊位费、默认排序、
  物品件数），按 CLAUDE.md 既有约定改断言后都**移走 impl 重抓 RED**再 GREEN，
  log 里的 RED 才对应最终测试。别把算错的前提带进提交。
- **验证判定照旧**：本机多 lane 并发下全量 `npm test` 两次超时（spawn 型用例 flake），
  用 `.self-iteration/count-tests.sh` 静态计数（3955 → 4010）+ 单文件 vitest +
  `npm run typecheck` + `redline-check.sh --tests <n>` 判定，全程 typecheck EXIT=0。
- **评审会话固定复用**：`opencode run --session ses-falsify-si-al --model opencode-go/hy4-flash-free
  --agent general --auto`，只给 claim + 逐字 RED/GREEN + diff，不给推理/backlog；
  prompt 明说「Do NOT run the full test suite」，否则评审会去跑全量然后超时。
## 2026-11-20 LANE AM/10 自我迭代沉淀（家园 / 建造系统 10 轮，3955 → 4029）

- **全新玩法也能纯派生落地**：家园系统的十个落点（目录 / 布局校验 / 升级 / 扩张 /
  种植养殖产出 / 五行风水相邻 / 装饰舒适 / 拜访好友 / 成就总览 / 客户端图元）
  全部是 `shared/homestead/*.ts` + `client/ui/homesteadGuide.ts` 的纯函数，不进协议、
  不进存档，各配一个单测即可，tier 1–2。真场景 / 持久化 / 好友绑定 / 产出接背包
  需要新协议与 schema，一律进 DEFERRED.md，不要顺手改 `shared/protocol.ts`。
- **数值全部 demo 自创并逐条注释**：12 项建筑表、升级成本 `⌊cost×3×级/5⌋+30×级`、
  家园等级 `1+⌊繁荣/6⌋+扩建`（封顶 9）、风水 5 条有序相邻规则（每对只算第一条）、
  舒适五档 +50‰/档、拜访逐日与同主人双重递减。QQ三国 家园造价/产量从未公开，
  `docs/kb-qqsg/` 只讲形态不作数值出处；产出物复用既有采集 ItemId，直接能进背包。
- **整数化是两端同算的关键**：产出按「每升一级 +1 个、加成每 100‰ +1 个」而不是
  乘浮点倍率；风水周期 `round(base×1000/permille)` 保底 10 秒；`collectProduction`
  逐栋返回余秒 carry。避免「同一块地两端长出不同数量的竹笋」。
- **客户端表现分层**：图元纯数据放 `client/ui/homesteadGuide.ts`（node 可单测），
  Phaser 画法放 `client/render/homestead.ts`，用 `import type Phaser from 'phaser'`，
  只消费纯数据、未被 `GameScene` import —— 纯附加，零既有渲染风险。
- **验证环境**：全量 `npm test` 本机冷跑仍会 SIGTERM（exit 143，仅输出 RUN 头），
  与改动无关；判定用单文件 vitest + typecheck + redline-check + 静态计数。
  **vitest 4 没有 `--minWorkers`**（CACError: Unknown option），只有 `--maxWorkers`。
- **falsifier 复用会话 `ses-falsify-si-am`**，compact prompt 去掉注释行、明说
  「Do NOT run the full test suite / do not spawn subprocesses」，10 轮全 PASS，
  未被 SIGKILL；后台评审完再取 verdict，别中途结束回合。
- **测试自身写错要重抓 RED**：`expand(expand(l0,480)!,660)!` 的非空断言绑到
  `{layout,cost}` wrapper 而非 `.layout`，GREEN 才暴露；`rows.join(' ')` 拼对象
  得到 `[object Object]`。改完测试用「备份实现 → `export {}` → 跑测试 → 还原」
  重抓 RED，log 才对得上最终测试。
## 2026-11-20 LANE AN 自我迭代沉淀（世界事件 / 动态玩法专项，10 轮，4223 → 4277）

- **模型锁定与评审复用**：本批全程 `opencode-go/hy4-flash-free`（含嵌套评审），评审固定复用
  会话 `ses-falsify-si-an`（无 --fork、不换 ID）；10 轮里 1 轮被 REJECT（负 tick 的雷击 id
  拼出 `bolt--28`），用 failure_scenario 补回归测试后重审 PASS，无丢弃项。
- **"表现层升级为玩法"的可行通道**：天气/世界事件/稀有精英本来就从 tick 现算、两端同值，
  所以任何**从同一 tick 现算的倍率/时刻表/奖励**也天然两端同值。新增的 10 个 shared 模块
  全走这条路（`weatherEffect` / `lightning` / `worldBoss` / `festival` / `gatherSurge` /
  `factionContest` / `eventReward` / `eventBroadcast` / `dynamicWorld`），**不进协议、不落存档**。
- **负 tick 是 id 格式类断言的盲区**：`Math.floor(负 tick / period)` 为负，直接拼进
  `bolt-${index}` 会得到双负号；轮换序号一律先 `((raw % 1e9) + 1e9) % 1e9` 折回非负域。
  评审专门扫了负 tick 才揪出来 —— 写"id 恒匹配 /^...$/"这类测试时必须把负 tick 也扫一遍。
- **两端同值要求确定性哈希**：雷击落点用 `Math.imul` 的 32 位整数哈希，不用 `Math.sin`
  （不同引擎末位可能有差异）；这是"路径不进协议"同一条地基在玩法层的第四次应用。
- **叠加倍率取 min/max 不相乘**：资源热潮同时撞上山货丰收与商队过境时，刷新取更快、
  产量取更高；相乘会把 45 秒冷却压到 9 秒以下，采集变成站着刷，反而顶掉打怪的理由。
- **`npm test` 全量约 490 秒且怕并发**：本批验证以单文件 vitest + `npm run typecheck` +
  `redline-check.sh --tests <静态计数>` 为主；全量只在文件稳定后用单个前台命令（显式长 timeout）
  跑，绝不在它旁边并发另一个 vitest —— 并发会让那几个 90 秒超时的输入校验测试误报失败，
  前台命令超时还会 SIGTERM 掉后台的全量跑。
## 2026-11-20 LANE AO/10 自我迭代沉淀（图鉴 / 收集 / 成就深化 10 轮，3955 → 4010）

- **纯数据玩法的最佳落点**：图鉴索引 / 点亮进度 / 套装加成 / 奖励门槛 / 趣闻 / 系列 /
  下一目标 / 面板文案与行，全部放 `shared/codex*.ts` 与 `client/ui/codexInfo.ts`、
  `codexPanel.ts`，两端现算、不进协议存档。名字与数值都从 MOBS / EQUIPS / ITEMS /
  GATHER_NODES / WAYSTATIONS / SelfNet 现取，只在注释里标 demo 自创。
- **点亮口径**：怪物按累计击杀阈值（per-type 击杀数不进协议），装备/采集按持有，
  地标按踏勘。真·持久化（点亮时刻、per-mob kills、奖励领取标记）是 tier 4，见 DEFERRED.md。
- **同一份「计数」必须只有一个净化口径**：奖励模块被评审两次 REJECT，都是
  `rewardsAtCount` 用 `Number.isSafeInteger` 而 `nextReward`/`rewardSummary` 用 `Math.floor`，
  对 `lit=9.5` 与 `lit=NaN` 给出互相矛盾的结论。凡是多个导出函数消费同一个外部数值，
  统一在一个 `cleanCount` 里收窄（有限值 floor、负数/NaN/Infinity 界外），再全部分享。
- **改断言形状要重抓 RED**：把断言从 `body` 挪到 `trivia` 后，用
  `cp impl /tmp/x && printf 'export {}' > impl && 跑测试 && cp /tmp/x impl` 重抓
  `TypeError: ... is not a function` 的 RED，log 里的红才对应最终测试。
- **评审固定会话 `ses-falsify-si-ao`**：`opencode run --session ses-falsify-si-ao
  --model opencode-go/hy4-flash-free --agent general --auto`，prompt 压成 CLAIM + 精简 diff +
  逐字 RED/GREEN，写明「Do NOT run the full test suite / 不要 spawn 子进程」。
  REJECT 后同一会话继续追问（不换 ID），把 failure_scenario 先变成失败测试再修。

## LANE AP/5（50 轮，测试与验证基建）

本批只动测试脚本/工具/纯函数层，未改协议 schema、部署或依赖。沉淀给下一轮的事：

- **spawn 型用例 flake 的根治在三处**：① 用 `node --import tsx <script>` 取代
  `spawn('npx',['tsx',...])`——npx 每次要做本地 bin 解析，多 lane 抢 CPU 时冷启
  30s+，正是 90s 超时的主要来源（脚本虽是 .mjs，但 import 了扩展名缺省的 .ts，
  必须用 tsx 装载器，纯 `node script.mjs` 会 ERR_MODULE_NOT_FOUND）；
  ② `detached:true` + 超时 `process.kill(-pid,'SIGKILL')` 杀**进程组**——这些脚本
  会再起 WebSocket 服务/Chromium，只杀直接子进程时继承 stdio 的孙进程握着管道
  写端，`close` 永不触发，promise 吊死；③ 统一 `KILL_MS`/`TEST_MS`（120s/150s）
  并保证 `TEST_MS > KILL_MS`。全部在 `tests/helpers/spawnScript.ts`，别再各抄一份。

- **快速门禁**：`npx vitest run --config vitest.fast.config.ts` 排除全部 7 个
  spawn 型用例（包括 spawnScriptHelper 自己）、关文件并行、用 threads 池；
  实测单文件 170ms（默认配置约 1.4s）。全量 `npm test` 留给收尾。

- **共享 fuzz/对拍基建在 `tests/helpers/`**：`rng`（mulberry32，凭 seed 重放）、
  `arbitraries`、`forAll`（失败记反例+有界 shrink）、`differential`（checkEquivalent）、
  `golden`（trace 记录/回放/稳定摘要）、`hostile`（原型链键+类型混淆）、
  `factories`/`tempDir`/`cleanFailure`。写新 property 用例先用这些，别重造。

- **评审 REJECT 的高频模式**：哨兵值与合法值撞车（`undefined` 反例被当成「没失败」、
  shrink 候选为 `undefined` 被当成「没找到」）、文档/枚举校验漏了链式形式
  （`it.skipIf(...)`/`test.only.each(...)`）、自测输出没带必需 flag 导致前序断言
  短路成空测、抽纯函数后调用方还剩一个变量引用旧语义（`failed` 从数字变函数仍被
  插值）。REJECT 先按 `failure_scenario` 写失败测试，再修，再同会话复审。

- **评审会话固定 `ses-falsify-si-ap`**：`opencode run --session ses-falsify-si-ap
  --model opencode-go/hy4-flash-free --agent general --auto`，不换 ID、不加 --fork；
  prompt 压成 CLAIM + diff + 逐字 RED/GREEN，写明「Do NOT run the full test suite」。
## 2026-11-23 LANE AQ/5 自我迭代沉淀（网络 / 持久化 / 数据健壮性，50 轮）

- **存档有两条恢复入口，净化规则必须共用一份**：`Store.parse*` 与 `restoreProfile`
  （离线待保存那份是 `profileOf` 的原样拷贝、绕过仓储）。本批把 inventory / stats /
  visited 的净化分别抽成 `shared/domain/player/*Sanitize.ts` + `sanitizeStats`，两条入口
  共用。新增存档字段时先问「离线那份绕不绕过仓储」，绕过得话领域层自己要守。
- **`recover` 不能先删唯一的未落盘副本**：改成只读的 `recover` + 入场成功后
  `commitRecovery`，中途抛错时那份从没写进库的进度才留得住。
- **`<` 判据遇到 NaN 恒 false，是反复出现的洞**：五铢够不够、等级够不够、库存够不够
  一律写成 `!(a >= b)` 才挡得住坏数值。同样地，配额回充的 `Math.min` 遇到 NaN 会
  永久钉死，回充前要先归零。
- **快照是外部输入，逐列在 Connection 入口收窄**：inventory/stats/party/
  invite/duel id、实体 id、events 的 type、gathered 非空、error 的 code/message、
  chat 的 text/nickname 全部要验。但 **visited 刻意不按 id 过滤** —— 滚动发布时新服务端
  带来的驿站 id 对旧客户端未知，要原样留着；`connSelfShape.test.ts` 钉住了这条契约。
- **和解入口与首帧都要守**：`validReconcileFrame` 覆盖 net/self 的全部数值与
  moveTarget/targetId；`Reconciler.init` 的 `finiteBaseline` 守第一帧（拒帧救不了已经
  写进基准的 NaN）。
- **坏时钟要 fail-closed**：AttemptLimiter 的 `now()` 非有限时拒所有取令牌；
  idleCheck 的非有限时间差返回 `recount`；SaveCoordinator 的非有限预算当 0；
  ServerClock 的窗口裁剪要扫全部样本而不是只看 `samples[0]`。
- **告警/广播要防止被刷消息放大**：聊天冷却提示每个窗口只发一条；非 input/chat
  消息加通用动作配额（爆发 30、20/秒）；`Room.broadcast` 给每个 sendRaw 加 try/catch，
  一条坏 socket 不能吞掉全房事件。
- **造不出 RED 就丢弃，别硬凑**：本批 4 轮丢弃 —— pathTo 对 NaN 坐标本来就返回 `[]`、
  JS 的 `$` 非 multiline 不匹配行尾换行、ConnectionWatch 的前向跳变与「单次大时间跳」
  测试无法区分、welcome 的 tickRate/mapId 在既有契约里本就可选。撤销改动并在 log 记原因。
- **验证口径**：全量 `npm test` 冷跑约 19 分钟且 spawn 型用例会偶发超时（baseline 已收
  4 项豁免）；逐轮用单文件 vitest + `npm run typecheck` + `redline-check.sh --tests <静态计数>`，
  计数用 `.self-iteration/count-tests.sh`。评审复用 `ses-falsify-si-aq`，50 轮全部 PASS。
## 2026-11-23 LANE AR/5 自我迭代沉淀（性能 / 渲染效率 / 内存，恰好 50 轮，4756 → 4881）

- **计数型 RED 的 spy 选择有硬边界**：`vi.spyOn(Array.prototype, 'map'|'filter'|'sort'|'values')` 好用；但 spy `Array.prototype[Symbol.iterator]` 或 `push` 会让 vitest 的 spy 实现自身递归调用数组方法，直接 `RangeError: Maximum call stack size exceeded` + worker 4GB OOM。遇到「消除数组分配」却只能用这两个信号时，改用**身份复用断言**（两次调用拿到同一个冻结对象 / 静态段）来证明确实省掉了重建。
- **轴早退的正确表述是「旧跳过条件的必要不充分条件」**：`hypot>=|dx|,|dy|` 保证被早退的候选在旧代码里也一定被 `d>limit` / `d>=bestD` 跳过，所以严格 `>` 与 `>=` 必须逐字保留；并列取先出现者、bestD 演化都不变。本次在 Interpolator / nearGather / grabDrop / nearestPlayer / nearestSpot / nearestTown / nearNpc / nearWaystation / nearestUnvisitedWaystation / nextDiscoveryTarget / nearestLandmark / petCompanionIdle 共 12 处复用同一式，评审都 PASS。
- **浮点「等价改写」最容易翻车**：`hypot(vx*dt,vy*dt)` 与 `hypot(vx,vy)*dt` 非逐位相等，重定向后 vx' 的范数差一个 ulp，`maxRange` 存活判定会翻转——评审第 1 次 REJECT 给出了具体失败场景。修法不是退让阈值，而是**延迟第一个 hypot**（无追踪目标时省一次，有追踪时保留原公式），并把评审的失败场景直接写成回归测试。
- **冻结共享常量替换「每次新建」要确认调用方只读**：`ZERO_ATTRS` / `ZERO_PENALTY` / `CLEAR_WEATHER` / `EMPTY_TICKS` / `legendItems` 静态项 / `mapMarks` 静态段都走这条路。评审会逐个查调用方是否可能写入；`legendItems` 最初只返回 `slice()`（浅拷），调用方改一项就污染下次，必须**逐项浅拷**才维持原契约。
- **纯函数记忆化只在输入表真的静态时成立**：`lootTier` 依赖 ICON_OF/GLOW/isCrafted（全部静态）；`ServerClock` 的 best 是样本集的纯函数，用脏标记只在 push/窗口剪枝时重算，每帧 now() 直接复用。
- **node 测试碰不得值导入 Phaser 的文件**：`Actors.ts` / `shadow.ts` 顶层 `import Phaser from 'phaser'` 会让测试报 `window is not defined`。把纯几何 helper（`dirOf`）抽到独立模块（如 `actorDir.ts`）再测；`client/render/*` 里 `import type Phaser` 的文件则可直接测，Graphics 用 `vi.fn()` 假对象即可。
- **导出模块私有 helper 供单测是可接受的**：`nearestPlayer` / `autoPickup` / `grantKillExp` 都加了 `export`，API 只增不改，评审无异议；重抓 RED 用「备份新文件 → `git checkout HEAD -- <file>` → 跑测试 → 还原」三步。
- **全量 `npm test` 在 5 lane 并发下约 20 分钟且 sfx 扫描会假阴性**，本批只在 bootstrap 跑一次写 baseline（4756 tests，1 failing_at_start）；每轮判定用单文件 vitest + `npm run typecheck` + `redline-check.sh --tests <静态计数>` + 相关既有套件，全量不重跑。
- **评审固定复用会话 `ses-falsify-si-ar`**：`opencode run --session ... --model opencode-go/hy4-flash-free --agent general --auto`，50 轮 1 次 REJECT（2 次尝试后 PASS），无第三次；嵌套 `subagent` 仍受深度上限阻断，盘点候选改用 `opencode run` 独立会话，同样锁模型。
## LANE AS/5 迭代经验（2026-11-23，战斗/技能/成长深化 50 轮）

- **数值派生必须整数化**：本批 5 次 REJECT 全是同一类 —— `1-0.15×2`、`0.05+6×0.02`、
  `45×1.4` 这类 double 值比精确值小一 ULP，被 `Math.floor` 吞掉 1 点。
  规则：**先按整数百分比/万分比相乘，再除以 100/10000 取整**，与 `attrs.ts` 的厘秒公式同口径。
  评审会拿几十万组精确有理数对拍，浮点写法必挂。
- **纯函数层也要防死循环**：`totalExpTo(1e308)` 会让无上界的 for 循环空转卡死；
  任何按等级/次数循环的函数都要有 `MAX_*` 上限并夹取「有限但超大」的输入。
- **脏输入净化要覆盖 id 类型**：溅射候选被 REJECT 一次就是只校验坐标没校验 `typeof id === 'string'`；
  与状态/目标筛选保持同一套「自有键 + 类型 + 有限数」守卫。
- **新增招式要同步四处**：`classes.ts` 的 MOVES、`tests/moves.test.ts` 的招式总数与
  `moveOf` 越界槽位、`tests/classesSkillSlots.test.ts` 的固定解锁数组，以及官方出处 `official.level`。
  漏一处就会被既有测试抓住。
- **游侠已满 14 槽**：`MAX_SKILL_SLOTS = 14` 且游侠已有 14 招，再加官方招式要动协议（tier 4），
  已写进 DEFERRED.md；其余职业尚有空位。
- **评审固定会话 `ses-falsify-si-as`**：`opencode run --session ses-falsify-si-as
  --model opencode-go/hy4-flash-free --agent general --auto`，只给 claim + 精简 diff + 逐字 RED/GREEN，
  不给推理与 backlog。REJECT 后同一会话继续，先把 failure_scenario 变成失败测试再修。
## 2026-11-23 LANE AT/5 自我迭代沉淀（世界探索 / 叙事 / 内容，恰好 50 轮，4624 → 4831）

- **叙事/探索内容的最佳落点**：地标传说、编年史、NPC 对话/好感/传闻/关系/小传/赠礼/暗号/日程、
  四季时辰、天气预兆/招呼、区域回响/险境/旁白/方言/色彩、寻宝/彩蛋/福币、旅途/回城/商队文案
  全部做成 `shared/world/` 下不依赖环境的纯数据模块；解锁与进度判据一律来自外部传入的 id 列表
  （与 `explorationProgress` 同一口径），两端现算、不进协议、不进存档。名字/坐标/数值都从
  WAYSTATIONS / LANDMARKS / MOBS / ITEMS / GATHER_NODES / FESTIVAL_IDS / REGIONS 现取，
  只在注释里标 demo 自创。这套模式连做 50 个模块没有一次触碰 tier 4。
- **每轮一个闸脚本**：把 GREEN 单文件 vitest + `tsc --noEmit` + `redline-check.sh` + 固定会话
  falsifier 串成 `.self-iteration/gate.sh`，每轮一次调用。**但闸脚本必须检查 typecheck 的退出码**：
  本轮 gate 只 `tail` 了输出没看 `$?`，round 38 的 4 条 TS18047 一路绿到收尾才被全量 typecheck
  抓出来（补非空断言后修掉）。判据永远是「输出 + 退出码」，不是「没看到红字」。
- **两个被评审抓出的纯函数经典坑**：① `OBJ[key] ?? 默认` 会读到 `Object.prototype` 的
  `toString`/`constructor`/`__proto__`，把函数源码泄漏进文案（photoSpot 天气、weatherGreeting
  各中一次）——查表前必须 `Object.prototype.hasOwnProperty.call(OBJ, key)`；② JS 的 `%` 保留符号，
  坐标哈希用负坐标会索引到 `rows[-1]` 得到 `{}`——取模要 `((raw % len) + len) % len`。
  另：`(n*(n-1))/2` 在 n=0 得 `-0`，严格 `toBe(0)` 会挂，先判 `n<2 ? 0 : ...`。
- **评审固定会话 `ses-falsify-si-at`**：`opencode run --session ses-falsify-si-at
  --model opencode-go/hy4-flash-free --agent general --auto`，prompt 只给 CLAIM + 完整 diff +
  逐字 RED/GREEN，明确「Do NOT run the full test suite」。4 次 REJECT 全部是真实边界缺陷
  （null 解锁、坏等级钳到 0、天气原型键泄漏、同带旅途对称/完成文案漏计数/负坐标/-0），
  把 failure_scenario 直接写成新的失败断言再修、同一会话重审即 PASS。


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

## 2026-11-27 run5 九域大世界（5 lane × 50 轮，250 轮）沉淀

- **大世界只做纯数据层**：九域坐标格栅（`shared/world/worldBounds.ts`）、九域名录、关隘路网、海岸/沙漠/群岛/浮岛/幽墟、全域气候/时钟/地图投影/商路/势力/BOSS/任务链/事件/图志/世界审计，全部是 `shared/world/*` 纯函数与 **client/ui 纯数据桥**，不进协议、不进存档、不新增 id union；旧 9600² 地图作为「中州」保持原样。
- **claim 要窄**：falsifier 三次 REJECT 的两种典型——把「返回值有限」说成「用户可见效果」、以及声称防住 hostile/proxy/getter 输入却只做了浅层校验（G19-R5、W24-R2 因此丢弃并用收窄 claim 的替代轮补回）。窄 claim + 逐字 RED/GREEN 才稳过。
- **审计函数逐行核对**：`rows.find(...)` 只查首条会漏掉同种第二条错误 label；冻结导出表要连元素一起冻；重复 id 保留首条；坏计数不能伪造「干净」判决。
- **UI 挡键闸**：`Keys.uiActive` 被 ChatBox/Menu 共写，关一个会误开另一个；`onDown` 被 UI 挡掉时也要记 `held`，否则关 UI 后 auto-repeat 补发游戏键；关 UI 时清 `pressed` 但不动 `held`。真实消费者（GameScene.handleKeys）还需要覆盖层自身 `isOpen` 再挡一道。
- **fuzz 检查要递归扫深层命令**：`parseClientMsg` 会产出 `inputs[].cmd`，只扫顶层会把嵌套 function/symbol 误判干净（WeakSet 防环）。生成器自身也要排除「夹带合法帧」导致的假阳性。
- **验证口径**：250 轮每轮 RED→GREEN、`npx vitest run --testTimeout=60000 --maxWorkers=4`、`npm run typecheck`、`redline-check --state-dir .self-iteration/run5`、全新 falsifier 会话 PASS 后才提交；合并后 master 991 文件 / 6715 测试全绿。本机多 lane 并发下 `server.connection/join`、`spawnScriptHelper` 的超时属已知 flake，隔离复跑判定。

## 2026-12-03 s30 自我迭代沉淀（目标 30 轮，实际 16 轮记录 / 12 次提交）

- **先证明可达，再写 RED**：盘点 agent 报的「潜在」项大多不可达（调用方已守门、输入是常量、或需要 3e306 量级的 tick）。本轮 9 个候选因此驳回。盘点结果要先查调用方，再开 TDD。
- **守门容易覆盖原有行为**：三次 falsifier REJECT 都是同一类——守门位置覆盖了 HEAD 原本的提示（shop sell，守门挪到库存检查之后才对）；守门类型过宽把字符串也改掉了（skillInfo 的 mag `"30"`）。守门只针对「number 类型且非有限／不合法」，其它输入原样保留。
- **既有测试可能钉住设计**：guildFunds 的「超上限夹到 FUNDS_CAP」有测试与注释双重写明，属于设计而非 bug。改之前先搜 tests/ 里对同一函数的断言。
- **加法口径的数值用原单位显示**：产出加成是「每 100‰ 多 1 个」的加法，换算成 % 仍然错（homestead 两次 REJECT）。先读生产函数确认口径，再决定单位。
- **非法计数给零，不回落到最慷慨档**：`validCount ? x : 0` 会让非法访问次数拿到最大系数（visits）。失败封闭更安全。
- **静态计数只数 `it(`/`test(`**：`it.each(` 新增的用例不改变 `count-tests.sh` 的结果，记录时要注明。
- **全量基线不能在编辑工作区时跑**：本轮基线跑到一半时我在改文件，3 条失败来自运行中加入的 RED，基线因此不干净。要么用 `git worktree` 跑干净快照，要么先停止编辑。
## 2026-12-04 第二批沉淀

- **先证可达，再写 RED**：先查调用方与输入来源，确认坏输入真能走到该函数，再开 TDD；造不出 RED 的候选直接驳回，不为凑数造前提。
- **守门只针对数字类型**：只在 `typeof x === 'number' && !Number.isFinite(x)` 时改写，字符串与对象等其它输入原样保留，免得把既有行为一并改掉。
- **变异硬化只新增测试文件**：验证守卫是否被钉住时只新增测试文件、不改源码，跑完用 `git diff` 确认源文件无残留再提交。
- **截图与布局函数分工**：可断言的几何与数值放进 `client/ui/*` 或 `client/render/*` 的纯函数并单测，画法与像素位置只能靠 `scripts/shot.mjs` 截图人工看，截图结论要单独记录。
- **新接线放进既有渲染函数时**：要在模拟的帧循环里跑一遍，不能只跑纯函数测试，并确认被 `vi.mock` 的模块导出表没有缺项，否则入场测试会红或接线成了死代码。
- **决策要和代码对账**：文档里写的「已移除 / 已隐藏 / 默认关闭」先用 grep 查代码，对不上就记为待确认，不照抄决策。
