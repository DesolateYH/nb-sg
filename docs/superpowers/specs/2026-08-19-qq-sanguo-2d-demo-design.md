# QQ三国风格横版 2D 联机 Demo — 设计文档

日期：2026-08-19
状态：已确认，待实现

## 1. 目标

做一个能在浏览器里多人联机的横版 2D 动作 demo，玩法和内容模仿《QQ三国》。核心验收：两个人打开网页，进同一张地图，能看见彼此走动、跳跃、砍怪，怪掉血掉东西，捡到秘籍解锁技能，打怪涨经验升级，聊天冒泡互相看得见，退出重进等级和背包还在。

先在本地跑通（localhost 开两个浏览器窗口即可验证），Dockerfile 一并写好，之后部署到服务器时直接用。

### 非目标

明确不做：账号密码注册、多地图切换、副本、组队系统、帮派、交易、摆摊、副将/元神、悟性技能、PVP、转职、NPC 商店、任务系统、反外挂。这些是《QQ三国》有而 demo 不做的东西，列在这里是为了防止实现时顺手往里加。

## 2. 技术栈

| 层 | 选型 | 理由 |
|---|---|---|
| 语言 | TypeScript 全栈 | 移动/碰撞/伤害判定只写一份，服务器和客户端共用，消除两端逻辑不一致这个经典问题 |
| 服务端 | Node 20 + `ws` | 单进程够用，无需框架 |
| 渲染 | Phaser 3 | 自带精灵动画、相机、输入、AABB 工具 |
| 打包 | Vite | 客户端构建，产物由 Node 静态托管 |
| 存储 | SQLite（`better-sqlite3`） | 同步 API，零运维，单文件 |
| 测试 | Vitest | 纯函数模拟层最适合单测 |

## 3. 架构

单个 Node 进程做三件事：托管静态页面、接 WebSocket、跑 20Hz 游戏循环。SQLite 落盘。没有 Redis、没有微服务、没有消息队列。

```
package.json            npm workspaces
shared/                 纯 TS，不碰 DOM 也不碰 Node API
  constants.ts          tick 率、重力、插值延迟等常量
  types.ts              PlayerState / MobState / DropState / Input
  protocol.ts           收发消息的类型定义与校验
  map.ts                巴郡东郊的平台 AABB 数组
  classes.ts            4 个职业的配置表
  mobs.ts               3 种怪的配置与掉落表
  items.ts              物品定义
  sim.ts                stepPlayer / stepMob / stepProjectile（纯函数）
  combat.ts             5 种判定原型的命中计算
server/
  index.ts              HTTP + WS 启动
  net.ts                连接握手、消息解析、速率限制
  room.ts               房间状态（玩家、怪、掉落、弹丸）
  loop.ts               20Hz tick：应用输入 → 怪 AI → 判定 → 广播
  spawner.ts            怪物刷新
  persistence.ts        SQLite 读写
client/
  main.ts
  scenes/BootScene.ts   加载资源、选职业、填昵称
  scenes/GameScene.ts   主场景
  net/Connection.ts     WS 连接、重连
  net/Reconciler.ts     本地预测与和解
  net/Interpolator.ts   其他实体的延迟插值
  ui/Hud.ts             血条、等级、经验条、技能 CD
  ui/ChatBox.ts         输入框与头顶冒泡
  ui/Inventory.ts       8 格背包
  render/Sprites.ts     贴图与动画注册（渲染层与逻辑层的唯一接缝）
```

**`shared/sim.ts` 是整个设计的支点。** 它导出的 `stepPlayer(state, input, dt)` 等函数不引用任何环境 API，服务器和客户端调用同一份实现。

## 4. 同步模型

服务器权威 + 客户端预测和解 + 其他实体延迟插值。

**常量**（`shared/constants.ts`）：

| 项 | 值 |
|---|---|
| 服务器 tick | 20Hz（50ms） |
| 客户端输入采样 | 60Hz |
| 输入发送频率 | 20Hz（每包携带累积的约 3 条输入） |
| 插值延迟 | 100ms |
| 重力 | 1600 px/s² |
| 跳跃初速 | −520 px/s |
| 玩家碰撞盒 | 32×48 px |
| 房间容量 | 20 人 |

### 客户端每帧

1. 采样输入，生成 `{seq, left, right, jump, attack, skill}`，压进 `pendingInputs[]`
2. **立即**本地调 `stepPlayer` 作用到自己的角色（预测）
3. 渲染

### 服务器每 tick（50ms）

1. 取出各玩家缓冲的输入，按 `seq` 顺序逐条 `stepPlayer`（`dt = 1/60`）
2. 跑怪物 AI、弹丸位移
3. 结算命中、伤害、死亡、掉落、经验
4. 广播快照

### 客户端收到快照

- **自己**：以服务器给的状态为基准，丢弃 `seq <= ackSeq` 的历史输入，把剩余的重放一遍。位置偏差小于 2px 时直接吸附，大于 2px 时在 100ms 内平滑过渡，避免可见的跳变。
- **别人、怪、掉落、弹丸**：进缓冲，按 `renderTime = now - 100ms` 在相邻两个快照之间线性插值。

### 刻意不做的事

**客户端不预测伤害。** 挥砍/施法动画本地立刻播放，伤害数字、怪的掉血、自己的掉血一律等服务器回包。这省掉一整层复杂度（伤害回滚、假命中修正），而在 demo 的延迟范围内玩家察觉不到。

## 5. 网络协议

JSON over WebSocket。单房间 20 人 × 20Hz 的快照体积约 800 KB/s 出口，demo 阶段可接受；超了再换二进制。

### 客户端 → 服务器

| 消息 | 载荷 |
|---|---|
| `join` | `{token?, nickname, class}` |
| `input` | `{inputs: [{seq, left, right, jump, attack, skill}]}` |
| `chat` | `{text}` |
| `pickup` | `{dropId}` |
| `useItem` | `{slot}` |

### 服务器 → 客户端

| 消息 | 载荷 |
|---|---|
| `welcome` | `{playerId, token, mapId, profile, serverTick}` |
| `snapshot` | `{tick, ackSeq, players[], mobs[], drops[], projectiles[]}` |
| `chat` | `{playerId, text}` |
| `event` | `{type: 'levelup'\|'drop'\|'death'\|'learn'\|'damage', ...}` |
| `error` | `{code, message}` |

快照中的实体字段：

- player：`id, x, y, vx, vy, facing, hp, maxHp, level, class, anim, stun, slow`
- mob：`id, type, x, y, vx, facing, hp, maxHp, anim`
- drop：`id, itemId, x, y`
- projectile：`id, kind, x, y, vx, vy, ownerId`

## 6. 战斗

服务器权威。全部判定实现在 `shared/combat.ts`，5 种原型：

| 原型 | 参数 | 说明 |
|---|---|---|
| `melee_box` | width, height, offsetX, activeTicks, damage, stun? | 朝向前方的矩形，持续若干 tick |
| `self_aoe` | radius, damage, knockback | 以自身为圆心的即时圆形 |
| `projectile` | speed, radius, damage, maxRange, slow? | 生成弹丸实体，逐 tick 位移与检测 |
| `ground_aoe` | castTime, range, radius, damage | 蓄力后在落点生成圆形伤害 |
| `ally_area` | radius, heal | 以自身为圆心，对范围内玩家结算治疗 |

状态只有两个字段，不是完整 buff 系统：

- `stun`：剩余昏迷 tick 数，大于 0 时忽略该玩家/怪的一切输入与 AI
- `slow`：剩余减速 tick 数，大于 0 时移动速度乘 0.5

## 7. 职业

Demo 实现 4 个职业。《QQ三国》另有游侠、唤灵两个后期职业，配置行在 `classes.ts` 里留好注释占位，不实现。

| 职业 | 武器/定位 | maxHp | atk | 移速 | 普攻 | 普攻 CD | 技能 | 技能 CD |
|---|---|---|---|---|---|---|---|---|
| 剑侍 | 剑・攻速最快 | 120 | 12 | 220 | **横剑击**（`melee_box` 窄） | 0.35s | **剑荡八荒**（`self_aoe` r=90） | 6s |
| 豪杰 | 斧・肉盾 | 160 | 15 | 180 | 斧击（`melee_box` 宽） | 0.6s | **霸王斧**（`melee_box` + 昏迷 2s） | 8s |
| 阴阳士 | 杖・法术爆发 | 90 | 10 | 200 | **炽炎袭**（`projectile`） | 0.5s | **狂炎涌**（`ground_aoe`，蓄气 0.6s，r=80） | 7s |
| 仙术士 | 扇・唯一治疗 | 100 | 8 | 200 | **寒冰刺**（`projectile` + 减速 1.5s） | 0.5s | **真元入体**（`ally_area` r=120，回血 60） | 10s |

仙术士的存在有额外价值：治疗队友是 demo 里唯一的玩家对玩家交互，只有服务器权威链路真的跑通，别人才会看到自己被奶——它是同步正确性的活体断言。

## 8. 内容层

全部取自《QQ三国》实际数据。

### 地图

**巴郡东郊**（蜀国初级区，1~3 级新手练级地图）。宽 3000 px，可视区 1280×720，相机跟随玩家。平台是 `shared/map.ts` 里手写的 AABB 数组，不引入 Tiled 编辑器。

### 怪物

同时存在 8 只，死后 10 秒在原刷新点重生。

| 怪 | 等级 | HP | atk | 移速 | 经验 |
|---|---|---|---|---|---|
| 竹叶青 | 1 | 40 | 5 | 60 | 20 |
| 小猕猴 | 2 | 60 | 7 | 90 | 35 |
| 红貂 | 3 | 80 | 9 | 110 | 50 |

AI 极简：巡逻区间内来回走；玩家进入 200px 感知范围则靠近；进入攻击距离则按 CD 攻击。

### 掉落

货币是**五铢**（《QQ三国》里打怪掉的绑定货币，不是铜钱）。回血药是**金创药**（回 100 HP）。

| 怪 | 掉落 |
|---|---|
| 竹叶青 | 五铢 10~20（100%）、金创药 30%、小毒囊 40%、青蛇胆 15%、真元入体秘籍 5% |
| 小猕猴 | 五铢 15~30（100%）、动物皮 40%、回城符 20%、剑荡八荒秘籍 5%、霸王斧秘籍 5% |
| 红貂 | 五铢 20~40（100%）、动物皮 30%、貂皮 20%、金创药 30%、狂炎涌秘籍 5% |

掉落物落在怪死亡位置，玩家走近按 **C** 拾取，**40 秒后自动消失**（原作数值：掉宝有 30 秒归属保护、40 秒后消失；demo 没有组队，不做保护期，只取 40 秒消失）。小毒囊、青蛇胆、动物皮、貂皮、回城符是无用途的材料，只占背包格——保留它们是因为原作就是这样，且能让背包看起来像回事。背包满时拾取失败，提示「背包已满」，掉落物留在原地。

### 秘籍解锁技能

《QQ三国》的技能是从怪身上爆秘籍学的。Demo 照搬：进游戏只有普攻，技能键是灰的，爆到本职业对应的秘籍并拾取后才点亮。

实现上就是玩家档案里的一个 `hasSkill: boolean`。成本近乎为零，但把「打怪 → 掉秘籍 → 解锁技能 → 打得更快」这条循环闭上了，比单纯砍怪涨经验有嚼头。

拾取到非本职业的秘籍时，进背包但不解锁，提示「此秘籍非本职业可用」。

### 进度

- 升级所需经验 = `100 × 当前等级`
- 每升一级：maxHp +20、atk +3，并回满血
- 经验归属最后一击者
- 背包 8 格，每格 `{itemId, count}`，金创药可用

### 按键

键位照搬《QQ三国》官方设定，不自创。

| 功能 | 键 | 原作依据 |
|---|---|---|
| 左移 / 右移 | ← / → | 官方：方向键移动 |
| 跳跃 | 空格 | 官方 |
| 普攻 | **A** | 官方：普通攻击 A；A 也是快捷栏热键 1 |
| 技能 | **S** | 官方快捷栏热键 2（热键 1~8 依次为 A S D F Q W E R） |
| 使用金创药 | **D** | 官方快捷栏热键 3 |
| 拾取 | **C** | 官方：拾取地面掉落物 |
| 背包 | **F2** | 官方：物品栏界面 F2 |
| 聊天 | **Enter** 打开输入并发送，**Esc** 取消 | 官方：Enter 聊天输入 |

原作还有 F1 状态、F3 技能、F4 交流、F5 任务、M 地图、G 对话、~ 切换友方、Z/X 快捷栏翻页等，对应的面板 demo 都没有，因此不实现。

**不实现 TAB 锁定目标。** 原作是「TAB 锁定目标 → A 攻击」的锁定制，demo 走几何 hitbox 判定（朝向前方的矩形/弹丸/圆形），不需要选中目标。这是本设计里最大的一处操作偏离，见第 15 节。

浏览器层面的三个实现约束：

1. **方向键和空格必须 `preventDefault()`**，否则页面会滚动。
2. **F2 必须 `preventDefault()`**。它在主流浏览器里没有默认绑定，可以安全拦截；F1（帮助）、F3（查找）、F5（刷新）、F12（开发者工具）不要用，其中 F12 在多数浏览器根本拦不住。
3. **聊天输入激活时，所有游戏按键失效**，只保留 Enter 和 Esc。否则打字会让角色乱跑乱砍。

### 玩家死亡

HP 归零后角色进入死亡状态（禁输入、播死亡动画），**3 秒后在出生点复活并回满血**。不掉经验、不掉物品、不掉五铢。死亡期间其他玩家能看到躺地状态。

Demo 只有一张图、三种低级怪，死亡是低频事件，惩罚机制没有存在价值。

## 9. 存档

SQLite 单表，全部走 `better-sqlite3` 的 prepared statement（参数化，不拼接字符串）：

```sql
CREATE TABLE IF NOT EXISTS players (
  id          TEXT PRIMARY KEY,
  nickname    TEXT NOT NULL,
  class       TEXT NOT NULL,
  level       INTEGER NOT NULL DEFAULT 1,
  exp         INTEGER NOT NULL DEFAULT 0,
  hp          INTEGER NOT NULL,
  has_skill   INTEGER NOT NULL DEFAULT 0,
  wuzhu       INTEGER NOT NULL DEFAULT 0,
  inventory   TEXT NOT NULL DEFAULT '[]',
  updated_at  INTEGER NOT NULL
);
```

身份：首次进入由服务端生成 UUID v4 作为 token，客户端存 localStorage，之后 `join` 时带上认人。

**这不是账号系统。** token 明文存在 localStorage，谁拿到谁就是那个角色，没有任何鉴权。Demo 范围内可接受，部署到公网前必须替换。此处不实现密码，正是为了避免引入需要认真对待的凭据存储。

写盘时机：每 10 秒批量写一次脏数据 + 玩家断开时立即写。

## 10. 输入校验与限流

所有来自客户端的数据一律视为不可信：

| 项 | 规则 |
|---|---|
| nickname | 长度 1~12，仅允许中文、字母、数字、下划线，服务端正则校验，不合规拒绝 `join` |
| class | 必须是 4 个职业枚举之一 |
| chat text | 长度 ≤ 100，服务端截断；渲染走 Phaser Text 对象，不经过任何 HTML 插入路径 |
| input | 每秒 ≤ 90 条，超出丢弃；`seq` 必须递增，重复的丢弃（客户端 60Hz 采样即 60 条/秒，留 50% 余量） |
| chat 频率 | 每 2 秒 1 条 |
| pickup / useItem | 服务端校验掉落物存在、距离 ≤ 60px、背包槽位合法 |

## 11. 错误处理

| 情况 | 处理 |
|---|---|
| WS 断线 | 客户端指数退避重连，最多 5 次（1s/2s/4s/8s/16s），带 token 恢复角色；5 次失败后显示「连接断开，请刷新」 |
| 输入丢包 | 服务器某 tick 没收到该玩家输入，沿用上一帧输入，最多 3 tick，之后视为静止 |
| 输入乱序/重复 | 按 `seq` 去重，乱序的按序号排序后应用 |
| 房间满员 | 拒绝连接，返回 `error{code:'ROOM_FULL'}` |
| 非法消息 | 记日志并断开该连接，不影响其他玩家 |
| SQLite 写失败 | 记日志，内存状态保留，下个周期重试；不中断游戏 |

## 12. 测试

| 层 | 内容 |
|---|---|
| 单元（Vitest） | `shared/sim`：给定输入序列，验证位置、跳跃弧线、平台碰撞、边界钳制符合预期 |
| 单元 | `shared/combat`：5 种判定原型各自的命中/不命中边界，含 stun/slow 的施加与衰减 |
| 单元 | `Reconciler`：构造服务器快照 + 本地输入历史，验证重放后位置收敛，且不产生震荡 |
| 集成 | 起服务器 + 2 个脚本 WS 客户端：A 攻击怪，验证 B 收到的快照里怪血量下降；A 击杀怪，验证经验写入 SQLite；A 发聊天，验证 B 收到 |
| 手动 | 本地开两个浏览器窗口，各选不同职业，验证走位、技能、治疗、拾取、聊天冒泡、刷新后存档恢复 |

## 13. 美术素材

Phase 1 全程用色块（玩家=蓝色矩形，怪=红色矩形，平台=灰线），把联机逻辑跑通。渲染层集中在 `client/render/Sprites.ts`，换贴图不改任何逻辑代码。

Phase 1 末尾接入 CC0 像素素材。候选来源（均需在下载页面逐个确认许可证文本，itch.io 的「free」标签不等于 CC0）：

- [Kenney](https://kenney.nl) — 全站 CC0，风格统一，切好的 spritesheet
- [itch.io CC0 平台游戏素材](https://itch.io/game-assets/assets-cc0/genre-platformer)
- [itch.io CC0 像素素材](https://itch.io/game-assets/assets-cc0/tag-pixel-art)
- [OpenGameArt CC0 资源合集](https://opengameart.org/content/cc0-resources) — 站内混有 CC0 / CC-BY / GPL，必须逐个核对
- Pixel Frog 的 Pixel Adventure、0x72 的 DungeonTileset II、VEXED 的 Paper Pixels

4 个职业不找 4 套人物素材，而是**同一套角色骨架 + Phaser tint 换色 + 武器作为独立叠加精灵**。这是横版游戏的常规做法，把素材需求从 4 套压到 1 套加 4 把武器。

## 14. 分阶段交付

每个阶段结束都是能跑起来的东西。

### Phase 1 — 联机核心（2~3 小时）

巴郡东郊地图与平台碰撞、移动与跳跃、客户端预测与和解、其他玩家插值、多人同屏、普攻、三种怪的 AI 与死亡重生。用色块渲染，末尾接入 CC0 素材。

**验收**：两个浏览器窗口，能看见对方实时走动跳跃，能砍怪，怪会掉血会死会重生，本地操作无可感延迟。

### Phase 2 — 三国味道（3 小时）

4 个职业的选择与属性差异、5 种判定原型、技能与 CD、秘籍掉落解锁技能、经验与升级、聊天头顶冒泡。

**验收**：4 个职业手感明显不同；仙术士能奶到别人且别人看得见；捡到秘籍技能键点亮；杀怪升级；聊天双方可见。

### Phase 3 — 收尾（1.5 小时）

五铢与物品掉落拾取、8 格背包与金创药使用、SQLite 持久化、Dockerfile。

**验收**：刷新页面等级、背包、五铢、已学技能全部恢复；`docker build` 后容器内能完整跑通上述所有验收项。

合计约 **7 小时**。

## 15. 与原作的偏离

实现时不要「顺手改回原作」，这些偏离是有意的：

1. **不做 DOT/HOT。** 原作的泣血斧、炽炎袭带「追魂」持续掉血，真元入体是每 3 秒回 70 点的持续治疗。Demo 一律改成即时结算——DOT 要拖一整套状态机（叠层、刷新、逐 tick 结算、客户端表现），跟 demo 目标不成比例。真元入体因此从「单体持续回血」变成「范围即时回血」。
2. **秘籍掉落关系重新分配了。** 查证过的真实关系只有：竹叶青掉玄冰护盾秘籍、小猕猴掉泣血斧秘籍和回风拂柳秘籍、红貂掉狂炎涌秘籍。Demo 为了让 4 个职业各有一本可解锁的秘籍，把掉落表重排了。其中只有「红貂掉狂炎涌秘籍」与原作一致。
3. **部分秘籍原作要找古书商人买**，demo 统一改成怪掉，不做 NPC 商店。
4. **豪杰的普攻用了通用名「斧击」。** 原作豪杰 0 级自带招式名没查到；泣血斧和霸王斧都是 1 级招式，demo 把霸王斧用作技能。
5. **技能等级不符。** 剑荡八荒是 25 级技能、真元入体是 5 级、狂炎涌和霸王斧是 1 级，demo 里全部通过秘籍在 1 级就能用。
6. **属性数值全部是 demo 自设。** 原作数值不可考，表里的 HP/攻击/移速只为让 4 个职业手感有区分度。
7. **不实现 TAB 锁定目标制。** 原作是「TAB 锁定 → A 攻击」，攻击必然命中选中的目标；demo 是几何 hitbox，砍空气就是砍空气。这是最影响手感的一处偏离，但锁定制会让服务器权威判定退化成「客户端告诉服务器我打了谁」，或者要求服务端维护一套目标选取与射程校验——跟 hitbox 方案是两条路，不能混。键位本身照搬。
8. **不做掉宝 30 秒归属保护。** 原作掉宝有 30 秒保护期、组队内任意成员可拾取；demo 没有组队系统，掉落物一落地就人人可捡，只保留 40 秒消失。

## 16. 参考来源

- [QQ三国官方资料站](https://sg.qq.com/cp/a20160415zlz/)
- [剑侍技能页（官方）](https://sg.qq.com/book2009/normal/people_02_1.htm)
- [蜀国怪物图鉴（官方）](https://sg.qq.com/book2009/normal/monster_01.htm)
- [蜀国初级区地图（官方）](https://sg.qq.com/book2009/normal/map_02.htm)
- [回复生命类道具（官方）](https://sg.qq.com/book2009/normal/props_03.htm)
- [豪杰职业页（官方）](https://sg.qq.com/cp/a20170606job/haojie.htm)
- [唤灵职业页（官方）](https://sg.qq.com/cp/a20170606job/huanling.htm)
- [游侠 - 百度百科](https://baike.baidu.com/item/%E6%B8%B8%E4%BE%A0/61075350)
- [仙术士 - 百度百科](https://baike.baidu.com/item/%E4%BB%99%E6%9C%AF%E5%A3%AB/9939225)
- [QQ三国 - 维基百科](https://zh.wikipedia.org/zh-hans/QQ%E4%B8%89%E5%9B%BD)
- [以《QQ三国》为例谈 MMORPG 经济系统（五铢/三国币）](https://www.gameres.com/839075.html)
- [新手入门 - 基本操作（官方，键位）](https://sg.qq.com/web2009/gamedata/gamedata_newpalyer_09.htm)
- [基本操作（官方，2016 版）](http://sg.qq.com/webplat/info/news_version3/159/23162/23163/23169/m14774/201604/453646.shtml)
- [自定义键盘揭秘（官方）](https://sg.qq.com/webplat/info/news_version3/159/4134/4135/4138/m4482/200601/136321.shtml)
