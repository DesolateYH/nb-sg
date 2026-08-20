# 从横版 2D 转向俯视角 MOBA 操作 —— 设计

日期：2026-08-20
状态：已实现（12 个 task 全部落地，见 `docs/superpowers/plans/2026-08-20-topdown-moba-pivot.md`）
取代：`2026-08-20-bajun-east-terrain-design.md`（横版地形还原，本设计使其作废）

## 1. 背景

现有 demo 是横版动作游戏：左右移动、跳跃、单向平台、朝向 ±1 的 AABB 命中盒。
使用者决定改成 LoL / 王者荣耀那类**俯视角 + 右键移动**的操作方式。

范围明确限定为**只换视角和操作**：玩法仍是巴郡东郊打怪练级、掉秘籍解锁技能。
不做推塔、兵线、局内成长，不做 PvP。四职业、三种怪、掉落、经验、存档全部沿用。

### 1.1 这次转向的代价，如实记录

**「还原《QQ三国》」这个前提没了。** 原作是横版。README 第一行、
`2026-08-19-qq-sanguo-2d-demo-design.md` 与 `2026-08-20-bajun-east-terrain-design.md`
两份文档都是照横版写的。转向之后这个项目是「三国题材、MOBA 操作」，
不再是 QQ三国 复刻。职业招式名、数值、怪物、物品仍取自原作，这部分还原保留。

**一条已落地的设计决定被翻过来了。** README 里写着「**没有 TAB 锁定目标**。
原作是锁定制，这里是几何 hitbox 判定——朝向错了就砍空气」。本设计采用锁定制
（见 4.7），等于反转这条。这是明知的取舍：换来的是操作与 LoL 一致，
代价是普攻不再需要瞄准。

**刚落地的横版还原作废**：`2a6c30c feat: 巴郡东郊按原作地貌重排，四层视差背景`
——`shared/map.ts` 扩到 4200 的三段地貌、`shared/mobs.ts` 的分段刷怪点、
`client/render/Backdrop.ts` 的四层视差。好消息是它已经入库，
那份地形推导（横移窗口、反向链接、坐标敏感陷阱）在 git 历史里可查，
将来想回头看有据可依。

## 2. 四个已确认的决定

| 决定 | 选择 | 主要理由 |
|---|---|---|
| 改动范围 | 只换视角和操作，玩法不动 | 服务器、网络、职业数据全留，两天可完成 |
| 移动模型 | 网格 A* 寻路 | 能绕过长墙与拐角，是 LoL 的手感；代价见 4.6 的风险 |
| 判定方式 | 锁定目标 + 射程判定 | LoL 原味；普攻无脑、技能要瞄的分工 |
| 地图布局 | 方形谷地 2400×2400，同心难度 | 中心村出生，越往外怪越强；俯视角摄像机好处理 |
| 投影 | 伪 2.5D，`screen.y = world.y × 0.6 − h` | 一行代码换俯角；A* 与所有判定仍在方形世界坐标里 |

> **实现后的修正（2026-08-20 实现完成时回写）**：下面第 4.5 / 4.6 / 4.8 / 6 / 12.1 / 12.3 节各有一处与最终实现不符，
> 已就地标注 `【修正】`。`PATROL_OMEGA` 从 0.5 改成 **0.4**——切向速度 ω×r 必须低于最慢的怪（竹叶青 60 px/s），
> 取 0.5 时是 60，怪永远追不上自己的巡逻点。

## 3. 保留 / 废弃 / 新增

**一行不改的**（这是改动能控制在两天的原因）：
`server/index.ts`、`server/net.ts`、`server/room.ts`、`server/loop.ts` 的循环骨架、
`server/persistence.ts`、`server/inventory.ts`、`server/spawner.ts` 的刷怪调度、
`client/net/Connection.ts`、`client/net/Interpolator.ts`、
`shared/items.ts`、`shared/mobs.ts` 的三种怪数值、`client/ui/*`。

**废弃的**：`shared/sim.ts` 的 `moveAndCollide`（重力 / 跳跃 / 单向平台扫掠 /
掉出地图拉回）、`shared/map.ts` 的 `Platform` 与 `terrainAt`、
`shared/combat.ts` 的 `meleeBoxOf` / `playerBox` / `mobBox`、
`shared/classes.ts` 的 `melee_box` 原型、`tests/sim.jump.test.ts`（453 行）。

**新增的**：`shared/pathfind.ts`、`client/input/Mouse.ts`、三个测试文件。
`client/render/Backdrop.ts` 整体重写。

## 4. 模拟层设计

### 4.1 坐标与实体

世界坐标是地面平面 `(x, y)`，两轴同权，**没有第三个轴，没有重力**。
`vx / vy` 从「水平速度 / 垂直速度」变成「地面平面上的速度分量」。

实体从 AABB 变成圆：

| 常量 | 值 | 用途 |
|---|---|---|
| `PLAYER_R` | 16 | 玩家碰撞半径（= 原 `PLAYER_W / 2`） |
| `MOB_R` | 18 | 怪碰撞半径（= 原 `MOB_W / 2`） |
| `PLAYER_W` / `PLAYER_H` | 32 / 48 | 保留，仅供渲染画竖立身体 |

`facing` 从 `1 | -1` 变成 `number`（弧度，0 = 正右，顺时针为正）。
**只供渲染朝向，不参与任何判定。** `onGround` 字段删除。

### 4.2 地图与网格

```ts
export type Obstacle =
  | { shape: 'rect'; x: number; y: number; w: number; h: number }
  | { shape: 'circle'; x: number; y: number; r: number }

export interface MapDef {
  id: string; name: string
  width: number; height: number      // 2400 × 2400
  spawnX: number; spawnY: number     // 中心村 (1200, 1200)
  obstacles: Obstacle[]
}
```

`platforms` 与 `oneWay` 一并删除。

**网格**：`CELL = 32`，`2400 / 32 = 75`，共 75 × 75 = 5625 格。
`walkGrid(map)` 把障碍按实体半径膨胀后烧成 `Uint8Array(5625)` 位图，
模块加载时算一次并缓存在 `MapDef` 上。膨胀量取 `PLAYER_R = 16`（半格），
所以玩家沿格心走时不会剐到障碍；怪半径 18 大 2px，靠 4.4 的位置钳制兜底。

**地貌分环**替代原来的 `terrainAt(x)`：

```ts
ringAt(x, y): 'bamboo' | 'creek' | 'ruins'
```
按到中心村 `(1200, 1200)` 的欧氏距离：`< 550` → 竹林（内环），
`550 ~ 1050` → 溪谷（中环），`≥ 1050` → 古迹（外环）。
与 `terrainAt` 一样只是查表，不参与碰撞。

**八个刷怪点**（`shared/mobs.ts` 的 `MOB_SPAWNS` 重排）：

| id | 怪 | 坐标 | 到中心距离 | 环 |
|---|---|---|---|---|
| m1 | 竹叶青 | (780, 1050) | 446 | 内 |
| m2 | 竹叶青 | (1550, 910) | 455 | 内 |
| m3 | 竹叶青 | (1280, 1660) | 467 | 内 |
| m4 | 小猕猴 | (500, 900) | 762 | 中 |
| m5 | 小猕猴 | (1900, 1500) | 762 | 中 |
| m6 | 小猕猴 | (1050, 1990) | 804 | 中 |
| m7 | 红貂 | (280, 1800) | 1098 | 外 |
| m8 | 红貂 | (2100, 500) | 1140 | 外 |

`patrolMin / patrolMax`（x 区间）替换为 `patrolRadius = 120`，见 4.8。

**障碍布置的三条硬约束**，由 `tests/map.test.ts` 断言：

1. 从中心村泛洪可达全部 8 个刷怪点，而且可达格数 = 全部可通行格数（零孤岛）。
2. 每个刷怪点的巡逻圆（半径 120）全程落在可通行格上。
3. 中心村四面留出口，不能被自己的矮墙围死。

**【修正】第 2 条要按网格判定，不能只按连续判定，余量是 190 而不是 138。**
实现时踩了这个坑：`settle` 把实体推出障碍时认的是 `walkGrid`（按 `PLAYER_R = 16`
膨胀、量化到 32px 格），格子只要有一角碰到膨胀后的障碍就整格作废。怪的巡逻圆是
纯几何的、不认识网格，所以圆上只要有一点落在废格里，`settle` 每一步都会把怪拽走
十几个像素，表现为**原地抽搐**。第一版布局里 m1 的巡逻圆有 35/720 个采样点落在废格里，
只因为一丛竹子的表面离刷怪点 163px。

实际需要的余量 ≈ 120（巡逻半径）+ 16（膨胀）+ 45（格对角量化）≈ 181，
所以**任何障碍的表面到任一刷怪点的距离要留到 190 以上**。
`tests/map.test.ts` 因此有两条巡逻圆断言：一条连续、一条按 `walkGrid`。

### 4.3 确定性 A*

新增 `shared/pathfind.ts`，唯一的新模块。**全程整数，没有任何浮点比较参与选路**——
这是两端结果逐格相同的前提。

- 8 邻域，正交代价 10、对角 14
- 启发式用整数化八向距离：`h = 14 × min(dx, dy) + 10 × (max − min)`
- 邻居遍历顺序写死：E, SE, S, SW, W, NW, N, NE（下标 0..7）
- 开表用二元堆，键是 `(f, cellIndex)`；**同 f 值按 cellIndex 升序打破平手**
- 禁止斜穿墙角：对角移动要求两个相邻正交格都可通行
- 起终点在同一格 → 返回空路径
- 终点不可通行 → 定长 BFS 找最近可通行格（邻居顺序同上，取第一个命中），
  再对该格寻路。这是 LoL 点击墙体时的行为
- 完全被围死 → 返回空路径，不死循环

**视线直连早退**：先用整数 Bresenham 检查起点格到终点格的直线是否全程可通行；
通则直接返回 `[终点]`，跳过 A*。绝大多数点击是视线可达的，这条同时是
性能优化（见 12.3）和路径质量优化（不走格心锯齿）。

**路径后处理**同样只用整数 Bresenham 做 string-pulling：
从当前 waypoint 起，能视线直达的后续 waypoint 一律跳过。
waypoint 存世界坐标格心（`cell × 32 + 16`），是整数，不会漂移。

### 4.4 移动与实体分离

`stepPlayer` 里 `moveAndCollide` 的位置换成「沿路径推进」：

朝当前 waypoint 走 `speed × dt`（`speed` 取 `CLASSES[cls].speed`，
`slow > 0` 时乘 `SLOW_FACTOR`）；距 waypoint 不足 4px 或本步跨过它，
则吸附到该点并推进 `pathIdx`；走完最后一个 waypoint 清空 `path`、
`moveTarget` 置空、`anim` 转 `idle`。

**碰撞规则**（决定了预测能不能活，见 4.6）：

| 组合 | 是否碰撞 | 理由 |
|---|---|---|
| 玩家 ↔ 静态障碍 | 是 | 沿路径走天然避开；被击退时靠位置钳制 |
| 玩家 ↔ 玩家 | **否** | 避免互相堵路 |
| 玩家 ↔ 怪 | **否** | 客户端对怪只做 100ms 插值、不预测。若玩家运动依赖怪的位置，预测必然发散 |
| 怪 ↔ 怪 | 是（仅服务端） | 纯表现，防止叠在一起；客户端插值即可 |

「玩家与怪不做分离碰撞」是**现状的延续**，不是本次新增的简化——
`2026-08-20-skill-attack-range-design.md` 第 3 节已明确记录了这一点。

**位置钳制**：每子步末尾，若实体圆心落在不可通行格内（只可能由击退造成），
推到最近可通行格的格心。遍历顺序同 4.3，确定性。

**击退**：`self_aoe` 的 `knockback` 从「水平推力」变成沿
`(目标 − 施法者)` 单位向量的 2D 推力。`KNOCKBACK_STUN_S = 0.25` 与
`KNOCKBACK_FRICTION = 0.88` 原值保留，硬直期间怪不沿路径走、只受速度衰减——
与现有 `stepMob` 的处理一致。

### 4.5 命令输入模型

输入从「60Hz 采样的连续布尔状态」变成「离散事件命令」，这是最大的结构变化：

```ts
// 旧
interface Input { seq: number; left: boolean; right: boolean
                  jump: boolean; attack: boolean; skill: boolean }

// 新
type Command =
  | { seq: number; type: 'moveTo'; x: number; y: number }
  | { seq: number; type: 'attackTarget'; id: string }
  | { seq: number; type: 'cast'; x?: number; y?: number }
  | { seq: number; type: 'stop' }
```

`attackTarget` 的语义是「走进射程后按 CD 持续普攻」——
`targetId` 存进 `PlayerState`，每子步检查距离：超出射程则朝目标寻路，
在射程内则停下按 `attackCd` 出手。目标死亡或消失则清空。

**【修正】输入流仍是每子步一条，不是稀疏命令流。**
稀疏流会让服务端无法知道两条命令之间过了多少个子步，沿路径走的位移两端对不上，
和解必然发散。最终实现保留「每子步一条、seq 与子步 1:1」的既有契约，
只把载荷换成 `{ seq: number; cmd: Command | null }`——绝大多数子步 `cmd` 是 `null`，
`Command` 本身不带 seq。

因此 `MAX_INPUTS_PER_SEC` **保持 90 不变**；`MAX_CMDS_PER_SEC = 20` 变成叠在上面的
第二道闸，只对 `cmd !== null` 的子步计数，超限时把 `cmd` 抹成 `null` 而不是丢掉子步——
丢子步会破坏 1:1 契约。线上体积反而比横版时代小（`{seq,cmd:null}` 比 5 个布尔字段短）。

### 4.6 预测与和解

`PlayerState` 新增三个字段：`moveTarget: {x, y} | null`、
`path: {x, y}[]`、`pathIdx: number`。

**A* 只在收到 `moveTo`（或 `attackTarget` 导致的追击重定向）那一步算一次**，
之后每子步只是沿 waypoint 推进。`stepPlayer` 因此仍是纯函数：
只读参数、只改 `p`，不碰随机与时钟。

和解流程与现在完全一样：`Reconciler` 把本地状态拨回服务端快照值，
再重放未确认的命令。重放时 `moveTo` 从同一位置触发 A*，
输入相同、算法确定 → 路径逐格相同 → 纠偏距离仍恒为 0。

**路径是派生状态，不进快照。** 快照只多带本人的 `moveTarget`（2 个数）
作同步锚点，供重连后恢复。其他玩家与怪照旧只传位置，由 `Interpolator` 插值，
不需要路径。

**【修正】客户端必须为每个 seq 记一份 path 快照。** 上面那段漏了一件事：
服务端在 ackSeq 时的 `path` 对应「应用到 ackSeq 为止」的状态，而客户端此刻的 `path`
已经走过更多 waypoint、更短了。拿客户端当前的 `path` 当重放基准会**跳过 waypoint**，
位置立刻发散——正是第 12.1 节担心的那种失效。

最终实现：`Reconciler.predict` 每步记一条 `{ seq, path, moveTarget }`，
`reconcile(ackSeq)` 取 seq 等于 ackSeq 的那一条当基准。pending 通常只有十几条、
每条路径十几个点，开销可忽略，而结果是**精确**的。顺带自愈：若服务端因命令配额
把某条 `moveTo` 抹掉了，`self.moveTarget` 会与记账对不上，这时改为按服务端的
`moveTarget` 从服务端位置重算。由 `tests/reconciler.test.ts` 的
「落后确认 20 步也不发散」钉住。

风险与兜底见 12.1。

### 4.7 判定几何

锁定制的连带简化。`AttackSpec` 的 `melee_box` 原型退役，换成：

```ts
| { kind: 'targeted'; range: number; dmgMul: number; stun?: number }
```

- **普攻锁定必中**：近战进射程即命中；远程（炽炎袭、寒冰刺）发追踪弹道，
  飞行只是表演，到达即命中
- **技能仍是几何判定**：`self_aoe`（剑荡八荒）、`ground_aoe`（狂炎涌）、
  `ally_area`（真元入体）三个原型是圆形范围，**与朝向无关，一行不改**
- `ProjectileState` 加 `targetId`，删「命中盒重叠判定」，改成「到达目标即命中」；
  `maxRange` 保留作脱手距离（目标跑太远则弹丸消失）。
  `stepProjectile` 里遍历 `map.platforms` 的阻挡判定一并删除——
  平台没了，而追踪弹既然必中就不该被障碍拦下

**官方 ×0.8 数值表整张保留**，语义从「命中盒尺寸」变成「射程半径」：

| 招式 | 旧原型 → 新原型 | 值 | 字段 |
|---|---|---|---|
| 横剑击 | melee_box → targeted | 60 | `range` |
| 剑荡八荒 | self_aoe（不变） | 60 | `radius` |
| 斧击 | melee_box → targeted | 60 | `range` |
| 霸王斧 | melee_box → targeted | 60 | `range`（`stun: 2` 保留） |
| 炽炎袭 | projectile（不变） | 224 | `maxRange` |
| 狂炎涌 | ground_aoe（不变） | 224 | `range` |
| 寒冰刺 | projectile（不变） | 208 | `maxRange` |
| 真元入体 | ally_area（不变） | 168 | `radius` |

`shared/combat.ts` 的 `meleeBoxOf` / `playerBox` / `mobBox` / `boxesOverlap` 删除，
`circleHitsBox` 改成 `circlesOverlap`，新增 `inRange(a, b, r)`（圆心距 ≤ r + 双方半径）。
`PICKUP_RANGE = 60` 保留，判定从 `|dx|` 改成 2D 距离。

### 4.8 怪物 AI

`stepMob` 的两处改动，其余（追击、CD 出手、硬直、死亡复活）逻辑不动：

1. `senseRange` / `attackRange` 从 `Math.abs(dx)` 换成 2D 欧氏距离。
   追击方向从 `dx > 0 ? 1 : -1` 换成朝目标的单位向量。
2. **巡逻**从 x 区间往返换成绕出生点走固定半径的圆：
   `patrolRadius = 120`，角速度写死 `0.5 rad/s`，相位由
   `m.patrolPhase` 累加。无随机、可测——与现有 AI 的纯函数性质一致。

追击不做寻路：怪直接朝玩家走，撞障碍就被 4.4 的钳制卡住。
理由是怪的追击距离短（`senseRange` 最大 200 出头），
给 8 只怪每子步跑 A* 不划算。**代价如实记录**：玩家可以隔着断墙风筝怪。

## 5. 客户端设计

### 5.1 投影

```
screen.x = world.x − camX
screen.y = world.y × 0.6 − camY − height
```

`Y_SCALE = 0.6` 定义在 `client/render/` 内，**模拟层完全不知道它存在**。
`height` 是实体的视觉高度，让所有物体看起来是竖立的、有体积：
玩家取 `PLAYER_H = 48`，怪取 `MOB_H = 36`，
障碍取 `ringAt(obstacle.x, obstacle.y)` 查表——
竹丛 60 / 溪水 0（贴地，不出体积）/ 断墙 80。
**`Obstacle` 类型里不存 `kind` 也不存 `height`**：材质与视觉高度一律由分环推导，
和 4.2「`ringAt` 只是查表、不参与碰撞」同一个套路。

反变换（鼠标点击 → 世界坐标）：`wx = sx + camX`、`wy = (sy + camY) / 0.6`，一行。

**深度排序按 `world.y` 升序绘制**，y 大的画在上层，天然遮挡关系正确。

### 5.2 摄像机

恒定跟随角色居中，边缘钳制在地图内，不缩放、不拖拽。
`Y_SCALE = 0.6` 下 1280 × 720 的视口覆盖 1280 × 1200 的世界范围，
2400 × 2400 的图约 1.9 × 2 屏，需要走图探索。
不做相机拖拽，所以也不需要回中键。

### 5.3 渲染层三处改动

1. **`client/render/Sprites.ts`** —— 色块从矩形改成「底部椭圆阴影 + 竖立身体」，
   按 `world.y` 排序绘制。血条画在身体正上方。
2. **`client/render/Backdrop.ts`**（`2a6c30c` 刚加的四层视差整体重写）—— 三环地面材质
   （竹林 / 溪谷 / 古迹）+ 障碍实体，材质靠 `ringAt(x, y)` 查表。
   视差层删除：俯视角摄像机两轴都动，横版视差不适用。
3. **`client/render/Effects.ts`**（343 行）—— **删掉刀光弧**（没有扇形了）。
   其余全部保留：`self_aoe` 圆、`ground_aoe` 预警圈与爆炸圈、弹道拖尾、
   受击闪白、死亡消散——这些本来就是圆形几何，在俯视角里比横版更合理。
   新增：地面点击标记、选中目标高亮环。
   **「几何一律从 `CLASSES` 现算、不写死任何数值」这条铁律不变。**

### 5.4 鼠标输入与操作

新增 `client/input/Mouse.ts`：右键 `contextmenu` 必须 `preventDefault`；
右键落点先做实体拾取（命中怪 → `attackTarget`），否则 → `moveTo`。

| 功能 | 操作 |
|---|---|
| 移动 | 右键点地 |
| 普攻 | 右键点怪（走进射程后按 CD 持续攻击） |
| 技能 | `Q`（需秘籍）。只有狂炎涌需要落点：按下进指示器，左键确认 / 右键取消 |
| 停手 | `S` |
| 金创药 / 拾取 / 背包 | `D` / `C` / `F2`（全部保留） |
| 聊天 | Enter 发送，Esc 取消（保留） |

`A`（原普攻）与 `空格`（原跳跃）就此空闲。
`client/input/Keys.ts` 删掉 `left` / `right` / `jump` / `attack` 的采样。

## 6. 协议变更

`shared/protocol.ts`：

- `input` 消息体：布尔快照 → `{ type: 'input', cmds: Command[] }`
- `PlayerState` 快照：删 `onGround`；`facing` 类型 `1 | -1` → `number`（保留三位小数，
  取整会把朝向抹成 8 个方向）
- **【修正】`targetId` 与 `moveTarget` 放 `SelfNet` 而不是 `PlayerNet`**：
  只有本人需要这两个字段（重连后重建 `path` 用），别人不需要。放私有段更省带宽也更少暴露
- `MobState` 快照：删 `onGround`；加 `patrolPhase`
- `path` **不进协议**（见 4.6）
- `CastEvent` 不变（它本来就只带「谁 / 哪招 / 在哪 / 朝哪」，不含几何）

## 7. 常量增删

**删**：`GRAVITY`、`JUMP_VELOCITY`、`MAX_FALL_SPEED`。

**加**：`CELL = 32`、`GRID_W = GRID_H = 75`、`CENTER_X = CENTER_Y = 1200`、
`RING_INNER = 550`、`RING_MID = 1050`、`PLAYER_R = 16`、`MOB_R = 18`、
`PATROL_RADIUS = 120`、`PATROL_OMEGA = 0.5`、`MAX_CMDS_PER_SEC = 20`。

**改**：`MAX_INPUTS_PER_SEC` 90 → 由 `MAX_CMDS_PER_SEC` 取代。

**不动**：`TICK_RATE`、`SIM_DT`、`SUBSTEPS_PER_TICK`、`INTERP_DELAY_MS`、
`PLAYER_W`、`PLAYER_H`、`MOB_W`、`MOB_H`（四者一律转为渲染尺寸，
碰撞改用 `PLAYER_R` / `MOB_R`）、`SLOW_FACTOR`、`KNOCKBACK_*`、
所有玩法数值（`MOB_COUNT`、`DROP_TTL_S`、`PICKUP_RANGE`、经验曲线等）。

## 8. 迁移顺序

起点是 `e1e86c4`。横版还原已在 `2a6c30c` 入库，无需额外的保底提交。

1. `shared/pathfind.ts` + `tests/sim.pathfind.test.ts`（先做，独立可测，
   不依赖任何其它改动）。
2. `shared/map.ts` 改形 + `walkGrid` + `ringAt` + `tests/map.test.ts`。
3. `shared/types.ts` / `constants.ts` / `combat.ts` / `classes.ts` 的类型与数值。
4. `shared/sim.ts` 重写 + `tests/sim.move.test.ts`，重写 `sim.player.test.ts`
   与 `sim.mob.test.ts`；删 `tests/sim.jump.test.ts`。
5. `server/combatResolve.ts` 改判定、`server/loop.ts` 与 `server/net.ts` 接命令。
6. 客户端：`Mouse.ts`、`Reconciler.ts` 换命令重放、渲染三处。
7. `scripts/` 7 个 smoke 脚本改输入构造。
8. README 改两处（第一行「横版动作 demo」、「没有 TAB 锁定目标」整段）。

第 1~4 步是主体，也是唯一出错代价高的部分。

## 9. 测试

**新增 `tests/sim.pathfind.test.ts`**：

- **确定性**：随机 200 组起终点，同输入两次独立调用的输出数组严格深相等
- 绕 L 形墙：路径每一格可通行、相邻格互为 8 邻居、不穿墙
- 不斜穿墙角：对角步的两个相邻正交格都可通行
- 终点不可通行 → 退化到最近可达格，且该格在所有可达格里距原终点最近
- 起终点同格 → 空路径；起点被完全围死 → 空路径且不超时
- 视线直连早退与完整 A* 的结果在无障碍直线上一致

**新增 `tests/sim.move.test.ts`**：沿路径推进最终停在目标 ±4px；
中途改 `moveTo` 立即换路径；`stop` 清空路径；`slow` 期间速度减半；
被击退进障碍后位置被钳回可通行格。

**新增 `tests/map.test.ts`**：4.2 的三条硬约束 + `MOB_SPAWNS.length === MOB_COUNT`
+ 每个刷怪点的 `ringAt` 与其怪种对应。

**删除 `tests/sim.jump.test.ts`**（453 行）。整套跳跃可达性 BFS 与积分仿真
随重力一起作废。

**重写**：`sim.player.test.ts`（命令 / 移动 / 射程）、`sim.mob.test.ts`（圆形巡逻 /
2D 追击）、`combat.test.ts`（`meleeBoxOf` 删了，改测 `inRange` 与 `circlesOverlap`）。

**改断言不改结构**：`classes.test.ts` 的「攻击距离 = 官方 × 0.8」那条规则测试
把 `melee_box → offsetX + width/2` 换成 `targeted → range`，其余七条不动。

**只改输入构造**：`server.*` 7 个集成测试与 `scripts/` 7 个 smoke 脚本，
断言逻辑一律不动。

**不加渲染测试**：仓库没有渲染测试基座，理由同
`2026-08-20-skill-attack-range-design.md` 第 6 节。

## 10. 验收标准

1. `npm test` 全绿，`npm run typecheck` 无错
2. `scripts/` 7 个 smoke 脚本全绿
3. 本地起服务，两个浏览器窗口：右键走位路径合理、绕得过断墙；
   右键点怪能追上并持续普攻；四职业技能各放一次，圆形范围与数值一致
4. 无丢包时和解纠偏距离恒为 0（沿用现有 `Reconciler` 的调试输出验证）
5. 从中心村能走到全部 8 个刷怪点，没有卡住的地形

## 11. 不在本次范围

- PvP、推塔、兵线、局内成长（那是另一个项目，见第 1 节）
- 怪的寻路（怪直接朝玩家走，玩家可隔墙风筝，见 4.8）
- 玩家之间与玩家怪之间的分离碰撞（见 4.4）
- 相机拖拽 / 缩放 / 回中
- 等距 45° 投影（已明确选伪 2.5D，见第 2 节）
- 账号系统与反外挂（README「这不是什么」一节的两个已知缺口，本次不碰）
- 美术素材接入（仍是程序化绘制的几何剪影风）

## 12. 已知风险

### 12.1 路径不同步

A* 结果是派生状态而非同步状态。一旦两端有任何不一致（例如某处遗漏的浮点比较、
或两端 `walkGrid` 因障碍表不同而不同），表现是**角色沿两条不同的路走**，
比现在的位置抖动更难排查。

缓解：4.3 的整数化设计 + 第 9 节的确定性测试（200 组随机起终点严格深相等）。
兜底：快照里给本人下发权威 `path`。这会增加带宽，所以先不做，
但如果实测出现路径分叉，直接走兜底而不是继续查浮点。

### 12.2 锁定制可能让战斗变无聊

普攻必中之后，操作深度只剩走位与技能瞄准。这是第 2 节那个决定的直接后果，
已确认接受。若实测手感偏薄，最小的补救是给近战普攻加一个前向角度限制
（背后的目标打不到），不需要改回几何判定。

### 12.3 A* 的 CPU 开销

**【修正】这一节的估计高了约 100 倍，早退覆盖率也估高了。**
用最终障碍布局实测（75×75 网格、障碍占 10.4%、4000 组随机可通行点对）：

| 指标 | 本节原估计 | 实测 |
|---|---|---|
| 视线直连早退覆盖率 | 「绝大多数」 | **26.5%** |
| A* 展开节点（均值 / 最大） | 最坏 5625 | **233 / 1847** |
| 400 次「LOS + 必要时 A*」耗时 | 有风险的量级 | **17.4 ms** |

400 次/秒是 20 人满编疯狂右键的上限，实测占单核 1.7%。结论：

1. **视线直连早退**（4.3）—— 只覆盖 26.5%，主要价值是**路径质量**（避免走格心锯齿），
   不是性能
2. 同一批输入里只留最后一条 `moveTo` —— 作为廉价保险已实现（`server/net.ts`）
3. ~~把 `CELL` 从 32 提到 48~~ —— **不需要做**

### 12.4 击退把怪推进障碍

4.4 的位置钳制能把它推回可通行格，但视觉上会有一次瞬移。
2400 × 2400 的图上障碍稀疏，击退距离只有 180，实际发生频率应当很低。
不为此额外做扫掠碰撞。
