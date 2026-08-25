# 手机端适配设计

日期：2026-08-21
状态：**部分实现**（2026-08-25，「疆域 10/20」）。落地与偏离见文末「实现记录」。
前置：`2026-08-20-topdown-moba-pivot-design.md`（俯视角 MOBA 操作的转向）

## 0. 目标与非目标

**目标**：手机浏览器打开 `http://120.48.178.102/sg/` 就能完整玩——
移动、锁定普攻、放技能（含三个要瞄的）、拾取、吃药、背包、聊天，
功能与 PC 端对等。横屏与竖屏都支持。中端安卓 ≥ 30fps。

**非目标**（明确不做）：

- PWA / 离线 / 安装到桌面
- 手柄支持
- 右摇杆自由瞄准（双摇杆）
- 手机端账号系统（整个 demo 都没有账号，见 README「这不是什么」）
- 横竖屏切换的动画过渡

## 1. 现状：手机上今天是完全不能玩

三处硬伤，缺一不可修：

1. `client/input/Mouse.ts:22` —— 触屏点击的 `pointer.button` 恒为 0（左键），
   而移动与普攻只认右键（`Mouse.ts` 把 `button === 2` 才翻成 `'right'`，
   `GameScene.handleMouse` 又 `if (press.button !== 'right') continue`）。
   手指点屏幕什么都不会发生。
2. `client/main.ts:32` —— 画布锁死 `VIEW_W × VIEW_H`（1280×720）+ `Scale.FIT`。
   竖屏手机上会被缩成中间一条窄带，上下大片黑边。HUD 字号是硬编码的 12~14px。
3. `Q / S / D / C / F2` 全是键盘键。手机没有键盘 →
   技能、停手、吃药、拾取、背包全部无法触发。

## 2. 输入层：触屏与键鼠合流，不写 `if (isMobile)`

新增 `client/input/Touch.ts`，与已有的 `Mouse.ts` / `Keys.ts` 平级。
**沿用 `Mouse.ts` 那条边界**：只把触点翻译成意图，语义判断留给 `GameScene`。

### 2.1 合流层

现在 `GameScene.update()` 里是一串 `this.keys.consumePress(KEY.skill)`。
直接在里面加 `|| this.touch.pressed('skill')` 会让每个调用点都长出分支。
改为加一个薄合流层 `client/input/Actions.ts`，把 Keys 的键盘边沿与
Touch 的按钮边沿并成一个源：

```ts
// GameScene 只认这个，不关心事件来自 Q 键还是技能按钮
this.actions.consume('skill')   // 'skill' | 'stop' | 'medicine' | 'pickup' | 'bag' | 'chat'
this.actions.moveDir            // null | 0..255
```

`Actions` 不含任何设备判断——键鼠没接就是没有键盘边沿，触屏没接就是
`moveDir` 恒为 null。**两种输入天然共存，桌面上插了触摸屏也能用。**

### 2.2 触点角色

触点在**按下的那一刻**判定一次角色并锁定，中途不改判（否则拖动会跨角色跳变）：

| 角色 | 判定条件 | 行为 |
|---|---|---|
| 摇杆 | 落在左半屏、且不在任何按钮命中框内 | 按下即原点（浮动式），死区 12px、满偏 48px |
| 按钮 | 落在按钮命中框内 | 产生按钮边沿；技能按钮进入拖动瞄准态 |
| 战场轻点 | 落在右半屏、且不在按钮命中框内 | 复用现有 `pickMob` 手动切目标 |

多指同时按住是允许的（摇杆 + 普攻），所以 Touch 层按 `pointerId` 分别记账。

### 2.3 设备判定

`matchMedia('(pointer: coarse)')` —— 粗指针即触屏。
另留 `?touch=1` URL 参数强制开启，给截图脚本与调试用。
**不按屏幕宽度判断**：横屏手机的宽度可能超过任何合理阈值，
而桌面浏览器缩小窗口不该切成触屏模式。

## 3. 模拟层：新增 `moveDir`

摇杆是**按住型输入**，而 README 明写「没有按住型输入了」。
这条设计决定要推翻，代价与实现如下。

### 3.1 数据形状

```ts
Command     += { type: 'moveDir'; dir: number }   // 0..255 整数，1/256 圈 ≈ 1.4°
PlayerState += moveDir: number | null
SelfNet     += moveDir: number | null
```

**方向必须量化成整数。** 两端从同一个整数算 `cos/sin`，不在协议里传浮点弧度。
这是照 `shared/pathfind.ts` 那条「整数网格 A\*，没有任何浮点比较参与选路」
的同一条纪律——预测与和解要逐位一致，输入就不能带浮点。

量化与反量化各只有一处实现，都放在 `shared/sim.ts` 里导出：

```ts
// 客户端：摇杆向量 → 整数。& 255 同时处理负角与 256 回绕
export const quantizeDir = (dx: number, dy: number): number =>
  Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * 256) & 255

// 两端：整数 → 单位向量。同一个 dir 必然得到同一对 double
export const dirVector = (dir: number): { ux: number; uy: number } => {
  const a = (dir / 256) * Math.PI * 2
  return { ux: Math.cos(a), uy: Math.sin(a) }
}
```

### 3.2 语义

- `moveDir` 与 `path` **互斥**：设 `moveDir` 清 `path` / `moveTarget`；
  设 `moveTo` 清 `moveDir`。两套移动语义永不同时生效。
- `stop` 命令清 `moveDir`。摇杆松手就发已有的 `stop`，不发明新命令。
- `advance()` 里 `moveDir !== null` 时走**分轴滑墙**，顺序固定为：
  1. 试整体位移 `(ux·v·dt, uy·v·dt)`，落点可通行就采纳；
  2. 否则试纯 x 位移 `(ux·v·dt, 0)`；
  3. 否则试纯 y 位移 `(0, uy·v·dt)`；
  4. 三者都不可通行就本步不动。

  「可通行」判定复用 `map.ts` 已有的格子查询，不新写几何。
  顺序固定是确定性的前提——两端必须按同一顺序试。
  这是唯一一段真正的新算法：现有 A\* 路径永远绕开障碍，
  所以 `advance` 从来不需要处理「撞墙」。
- `p.facing` 仍由**实际位移**推出（`advance` 现有行为不改），
  所以贴墙滑行时朝向跟着滑动方向而不是摇杆方向。这与 `moveTo` 路径移动一致。
- `parseCommand` 加校验：`Number.isInteger(dir) && dir >= 0 && dir <= 255`。
- `moveDir` **不进存档**（瞬时状态），**不进 `PlayerNet`**（`vx/vy` 已经能表达远端表现）。

### 3.3 摇杆按住时不自动追击

摇杆按住期间，`targetId` 只用于「进射程就自动出手」，
`stepPlayer` 里那段追击寻路整段跳过；松手（`moveDir === null`）后
退回现有的追击逻辑。

理由：手指正在指方向的时候角色自己往别处跑，是手机上最劝退的一种失控感。
代价：远程职业得自己走进射程。

### 3.4 `SelfNet` 必须加 `moveDir`，否则和解会发散

这是本次改动里最容易漏的一条。

`Reconciler.reconcile` 用 `clonePlayer(prev)` 建重放基准，
`prev.moveDir` 是**「现在」**的值，而基准应该是 **ackSeq 那一刻**的值。

发散路径：ack 之后玩家按下摇杆，pending 里前两个子步 `cmd` 为 null、
第三步才出现 `moveDir` 命令。基准从 `prev` clone 过来时 `moveDir` 已经是 7，
于是前两个重放子步拿着 7 空跑位移——而权威侧那两步根本没在动。
纠偏距离不再恒为 0，画面开始抖。

解法：服务器把权威 `moveDir` 放进 `SelfNet`，`reconcile` 里
`base.moveDir = self.moveDir`。这与 `targetId` / `moveTarget` 现在进 `SelfNet`
是**同一个原因、同一条路**，不发明新机制。

**`Reconciler` 的代码一行都不用改**，只加这一行赋值。
`path` 那套 `marks` 记账不受影响——`moveDir` 生效时 `path` 恒为空。

## 4. 视口与相机

### 4.1 画布改成全出血

`main.ts`：`Scale.FIT` + 固定 1280×720 → **`Scale.RESIZE`**。
画布尺寸 = CSS 视口尺寸，无黑边。横竖屏同构，一套控件两种方向共用。

`VIEW_W` / `VIEW_H` 保留：桌面端首屏仍按它建 game，
且 `tests/constants.test.ts` 在用。

### 4.2 相机缩放

```
桌面端（pointer: fine）：zoom 恒为 1        —— 现有观感一个像素都不动
触屏端（pointer: coarse）：zoom = clamp(shorterCssEdge / 420, 0.7, 1.1)
```

按**短边**定，理由是角色在屏幕上的物理大小在各机型上大致恒定，
且横竖屏切换时角色不会突然变大变小。实测值：

| 设备 | CSS 视口 | zoom | 世界可视跨度（宽 × 高） |
|---|---|---|---|
| iPhone 14 竖屏 | 390 × 844 | 0.93 | 419 × 1512 |
| iPhone 14 横屏 | 844 × 390 | 0.93 | 908 × 699 |
| iPad 竖屏 | 820 × 1180 | 1.10 | 745 × 1073 |
| 桌面 | 1280 × 720 | 1.00 | 1280 × 1200 |

### 4.3 竖屏窄视野：一个不能两全的取舍

竖屏下世界可视范围的高宽比是**结构性固定**的：

```
世界高/世界宽 = (cssH / Y_SCALE) / cssW = (844 / 0.6) / 390 = 3.6
```

所以「竖屏横向看到 ±360 世界单位（够覆盖游侠 330 射程）」与
「竖屏纵向不要看到整张 2400 的图」**不可能同时成立**——这是算术，不是调参。

**选择：按短边定 zoom，接受竖屏横向只看到 ±210 世界单位。**
后果与补偿：

- 自己的远程招式打得到画面外：游侠 330、阴阳士 280、唤灵 240 都 > 210。
  → 补偿 1：**自动索敌只在可视矩形内选目标**。可视矩形取
    `cameras.main.worldView` 反投影回世界坐标（`x` 直接用，
    `y` 除以 `Y_SCALE`），再内缩 `MOB_R` 使边缘半露的怪也算可见。
    这个反投影只在 `render/project.ts` 里加一个函数，
    不把 `Y_SCALE` 泄漏到别处。
    手动点怪（§2.2 的战场轻点）天然只能点到画面里的怪，不需要额外限制。
  → 补偿 2：锁定目标出画时，在画面边缘沿方向画一个小箭头 + 距离数字。
- **不存在「被看不见的怪打」**：`shared/mobs.ts` 里三种怪的 `senseRange` 全是 200，
  `attackRange` 44。竖屏横向可视半径 210 > 200，能追你的怪必然在画面里。

`Y_SCALE` 一个字都不改。它是「世界永远是方的、只有 `project.ts` 知道压扁系数」
这条契约的锚点，按方向改它等于把契约作废。

## 5. UI 独立成 Scene

### 5.1 为什么必须做——实测结论

`npx tsx scripts/shot.mjs --zoom 0.6` 截出来的图里，
HUD **缩到了 60% 并且从左上角位移到了画面中间**。
Phaser 的相机 zoom 会连 `setScrollFactor(0)` 的对象一起变换——
`scrollFactor` 只管滚动偏移，不管缩放。

只要 §4.2 的 zoom ≠ 1，HUD 与触屏按钮就会跟着变形。
按钮变形是功能问题（命中框会缩到 44px 以下），不是观感问题。

考虑过的替代方案与否决理由：

- **在主相机上补一个 UI 相机 + `mainCam.ignore(uiObjects)`**：
  UI 对象是可枚举的（Hud 7 个、Inventory 10 个、notices 1 处），
  但反向的 `uiCam.ignore(worldObjects)` 做不到——世界对象由 6 个 render 模块
  动态创建，没有统一登记处。UI 相机会把整个世界再画一遍。
- **给 HUD 坐标与字号除以 zoom 反补偿**：`scrollFactor: 0` 的对象在 zoom 下
  渲染位置是绕相机中点变换的，反解出来的坐标公式没人看得懂。

### 5.2 方案

新增 `client/scenes/UiScene.ts`，与 `GameScene` **并行运行**、渲染在上层，
自带一个 zoom 恒为 1 的相机。Phaser 的每个 Scene 有独立相机，
在 UiScene 里创建的对象只被 UiScene 的相机看见，**零 `ignore()` 记账**。

迁进 UiScene：`Hud`、`InventoryPanel`、系统提示（notices）、新的 `TouchControls`。
`ChatBox` 不迁——它是原生 `<input>`，本来就不在 Phaser 里。

两个 Scene 通过 scene 事件通信，不互相持引用：

```
GameScene → UiScene:  emit('hud', HudView) / emit('notice', text) / emit('pickup-avail', bool)
UiScene   → GameScene: emit('action', 'skill' | 'stop' | ...) / emit('movedir', 0..255 | null)
```

顺带收益：`GameScene` 从 938 行降到约 800，UI 与世界的边界变清楚。
这是本次任务路上的顺手改进，不是无关重构。

## 6. 触屏控件与响应式布局

### 6.1 布局（横竖同构，全屏覆盖）

```
横屏 16:9
┌─────────────────────────────────┐
│剑侍·小明 Lv.5            [包][聊]│
│████████░░ 120/180               │
│▬▬▬▬░░░░                         │
│                                 │
│             战   场              │
│                          ┌──┐   │
│                    ┌─┐   │药│   │
│    ╭────╮          │Q│   └──┘   │
│   │   ●  │         └─┘          │
│    ╰────╯       ╭──────╮        │
│                 │ 普攻  │        │
└─────────────────────────────────┘

竖屏 9:16
┌──────────────┐
│剑侍 Lv.5  [包]│
│██████░ 120/180│
│▬▬▬░░░     [聊]│
│              │
│    战   场    │
│              │
│              │
│         ┌──┐ │
│    ┌─┐  │药│ │
│    │Q│  └──┘ │
│    └─┘       │
│ ╭───╮╭─────╮ │
││  ● ││ 普攻 ││
│ ╰───╯╰─────╯ │
└──────────────┘
```

新增 `client/ui/TouchControls.ts`：摇杆、普攻、技能、金创药、
上下文拾取按钮、背包/聊天小图标。

- 所有尺寸从一个 `uiScale = clamp(shortEdge / 420, 0.85, 1.4)` 派生。
  这是**独立于相机 zoom 的第二个比例**——按钮该按拇指定大小，不该按世界定。
- 按钮命中框 ≥ **44 CSS px**（Apple HIG 最小可点尺寸）。这条进单测。
- 安全区用 `env(safe-area-inset-*)`，刘海与底部横条区域不放控件。

### 6.2 手机上砍掉与改形的交互

- **不出「S 停手」按钮**：摇杆松手即停，按钮是多余的。
- **拾取按钮只在 `PICKUP_RANGE`(60) 内有掉落时淡入**，省一个常驻按钮。
- **背包在窄屏（shortEdge < 500）改成居中浮层**，不再右上贴边——
  现在 `Inventory.ts` 里 `x = scene.scale.width - w - 16` 在 390 宽的屏上会压住普攻按钮。
- **要瞄的三个技能**（狂炎涌 / 灵脉结络 / 箭阵）：
  按住技能按钮 → 出指示圈 → 手指在按钮上拖动决定方向或落点
  （偏移量线性映射到该技能的最大射程）→ 松手释放。
  向按钮外**上方**拖出 > 60px 再松手 = 取消。
- **聊天**：右上小图标打开现有的原生 `<input>`。软键盘弹出会触发 resize，
  §6.3 的 `layout()` 已经能处理。

### 6.3 重排

`Hud` / `InventoryPanel` / `TouchControls` 各实现一个 `layout()`，
由 `scale.on('resize')` 驱动。硬编码坐标（`Hud` 的 `X = 14`、
`Inventory` 的 `scene.scale.width - w - 16`）全部改成从
`scale.width/height` 与 `uiScale` 派生。

布局计算抽成纯函数（`client/ui/layout.ts`），这样能直接单测，
不用起 Phaser。

### 6.4 加入页（HTML）

- `#classes` 六个职业 radio 加 `flex-wrap` + 窄屏两列 grid，
  现在的单行 flex 在 390 宽上会溢出。
- `#hint` 在 `(pointer: coarse)` 下换成触屏文案。
  `index.html` 里那段注释明确记着「操作说明必须和 `Keys.ts` 对得上」，
  上次转俯视角时八项里四项没跟着改。这次不能重犯。
- `viewport` meta 加 `viewport-fit=cover, user-scalable=no`。
- `touch-action: none` + `overscroll-behavior: none`，
  否则拖摇杆会滚页面 / 触发下拉刷新。

## 7. 性能降级（目标：中端安卓 ≥ 30fps）

- **DPR 封顶 2**：`Math.min(devicePixelRatio, 2)`。
  DPR 3 的手机按 3 渲染等于 2.25 倍像素量，白烧。
- **触屏端 `FX_SCALE = 0.5`**，从一处读。`Effects.ts` 里的粒子数、
  尘土数、伤害数字并发上限乘它。
- **地面烤图 RenderTexture 分辨率跟随最终 DPR**，不再固定。
  README 记着这三层烤图是 52→60fps 的来源，分辨率不跟 DPR 会在高 DPR 机上翻倍开销。
- **屏幕震动幅度在触屏端减半**：手机是握在手里的，同样幅度体感更强。

## 8. 验收

### 8.1 截图脚本扩两个 flag

`scripts/shot.mjs`：

- `--viewport 390x844` → CDP `Emulation.setDeviceMetricsOverride`
  （`mobile: true`、`deviceScaleFactor: 3`、`screenOrientation`）
- `--touch` → CDP `Input.dispatchTouchEvent`，走真实触摸事件路径而不是合成鼠标

### 8.2 新端到端脚本

`scripts/smoke-touch.mjs`：真服务器 + 真浏览器 + 真触摸事件，
走完「摇杆移动 → 普攻 → 技能 → 拾取」，
断言服务端的位置真的变了、怪的血真的掉了。
形式对齐现有 7 个 smoke 脚本。

### 8.3 新单测

| 文件 | 断言 |
|---|---|
| `tests/sim.movedir.test.ts` | 沿墙滑不穿墙、撞角不穿墙、松手停、量化方向两次调用逐位一致 |
| `tests/reconciler.movedir.test.ts` | 摇杆持续按住 200 步纠偏恒为 0；含「ack 后前两步 cmd 为 null」那条发散路径的回归 |
| `tests/protocol.test.ts`（补） | `moveDir` 校验：非整数 / 负数 / > 255 / NaN / 字符串一律拒 |
| `tests/ui.layout.test.ts` | zoom 公式的四个实测值、按钮互不重叠、命中框 ≥ 44 |

### 8.4 门槛

- `npm test` 与 `npm run typecheck` 全绿
- 现有 7 个 smoke 脚本继续全绿（`moveDir` 不能破坏 `moveTo` 那条路）
- `shot.mjs --viewport 390x844 --bots 6 --move` 下 rAF 自计帧率 ≥ 30
- 桌面端 headless 截图（DPR 1）与改动前**逐像素无差异**：
  zoom 恒为 1、`FX_SCALE` 恒为 1、烤图分辨率在 DPR 1 下不变、
  UI 迁 Scene 后坐标不变。
  高 DPR 的真实桌面浏览器上烤图会变清晰（分辨率跟 DPR 了），
  这是改进而非回归，故不纳入逐像素门槛。

## 9. 改动清单

新增：

```
client/input/Touch.ts        触点 → 意图
client/input/Actions.ts      键盘边沿与触屏边沿合流
client/scenes/UiScene.ts     独立 UI Scene（zoom 恒 1）
client/ui/TouchControls.ts   摇杆与按钮
client/ui/layout.ts          布局计算纯函数
tests/sim.movedir.test.ts
tests/reconciler.movedir.test.ts
tests/ui.layout.test.ts
scripts/smoke-touch.mjs
```

改动：

```
shared/types.ts       Command += moveDir；PlayerState += moveDir
shared/sim.ts         applyCommand 加分支；advance 加分轴滑墙；追击段跳过 moveDir
shared/protocol.ts    SelfNet += moveDir；parseCommand 加校验
server/room.ts        快照里带上 moveDir
client/net/Reconciler.ts   base.moveDir = self.moveDir（一行）
client/main.ts        Scale.RESIZE、DPR 封顶、启动 UiScene
client/scenes/GameScene.ts  UI 迁出、接 Actions、相机 zoom、可视矩形索敌、出画箭头
client/ui/Hud.ts      layout()、尺寸从 uiScale 派生
client/ui/Inventory.ts      layout()、窄屏居中浮层
client/render/Effects.ts    FX_SCALE
client/render/ground.ts     烤图分辨率跟 DPR
client/index.html     viewport meta、touch-action、职业选择换行、触屏操作说明
scripts/shot.mjs      --viewport / --touch
tests/protocol.test.ts      moveDir 校验
README.md             操作表补触屏一列；架构一句话补「按住型输入」的推翻
```


---

## 实现记录（2026-08-25，疆域 10/20）

这份文档写得比一轮能做的多。这一轮做的是「**手机上真的能玩**」那一半，
另一半连同**偏离的理由**记在下面——偏离不是漏做，是权衡之后换了路。

### 已落地

- §2 输入层：新增 `client/input/Touch.ts`，按 pointerId 分角色记账、
  按下那一刻锁定角色。**没有加 §2.1 的 `Actions.ts` 合流层**：
  GameScene 里只多了一处 `handleTouch()`，把触屏边沿翻成和键盘同一批调用
  （`pressSlot` / `useMedicine` / `tryPickup`），六个调用点一个都没长出分支，
  合流层要解决的问题没有出现。
- §2.3 设备判定：`wantsTouchUi()`，粗指针 / `maxTouchPoints` / `?touch=1`。
  **实测踩到一个坑**：只靠「收到过触点」判的话，手机上的第一下必然点在
  右下角那排 DOM 任务栏上——那一下被 DOM 吃掉，Phaser 收不到，
  于是永远切不进触屏模式。横屏下点技能按钮的位置，打开的是「商店」菜单。
- §6.1 控件与布局：`ui/touchLayout.ts`（纯函数）+ `render/touchControls.ts`。
  命中框 ≥ 44、两两不重叠、不压 HUD 面板、不压小地图、窄屏自动换行，
  六条都进了 `tests/touchLayout.test.ts`。「不压小地图」那条是补写的：
  横屏 844×390 下「拾」按钮正好压掉小地图下沿。
- §6.4 加入页：viewport meta（`viewport-fit=cover` + `user-scalable=no`）、
  `touch-action: none` + `overscroll-behavior: none`、
  操作说明分触屏/键盘两套（`hintRows(touch)`，配套单测断言触屏那版
  一个键盘键都不提）。
- §8.1 截图脚本：`--viewport`（含 `Emulation.setTouchEmulationEnabled`——
  只改尺寸的话事件仍是鼠标事件，`wasTouch` 恒为 false）、`--tap`、`--drag`。

### 偏离

**§3 `moveDir` 新命令 → 改为复用 `moveTo`。**
摇杆按住时每 130ms 朝手指方向发一条落点在前方 300px 的移动命令，松手发 `stop`。
理由：`moveDir` 要同时动模拟层（分轴滑墙）、协议层（`SelfNet` 加字段）与和解
基准三处，文档 §3.4 自己也标了「本次改动里最容易漏的一条」；复用 `moveTo`
一行模拟代码都不用改，也就不可能把两端跑散。代价是撞墙时角色绕路而不是
贴墙滑——在这张图上反而更省事。§3.3「摇杆按住时不自动追击」因此也不需要。

**§4.2 相机缩放 + §5 UI 独立 Scene → 都不做。**
两者是一件事：只有 zoom ≠ 1 才需要 UiScene。这一轮触屏端 zoom 保持 1，
于是 §5 整节的动机消失。文档 §5.1 的实测结论是对的（zoom 会连
`setScrollFactor(0)` 的对象一起变换），「疆域 9/20」加设置页时又独立撞了一次，
理由记在 `client/ui/settings.ts` 顶部。代价：手机上角色偏小。

**§6.2 拖动瞄准 → 改为「点技能 → 点战场」两下。**
已有的指示器状态（`aimingSlot`）本来就是「先选招、再点落点」，触屏上
第二下直接复用战场轻点，零新机制。拖动瞄准要多一套按住态与取消手势。

### 还没做

§7 全部（DPR 封顶、`FX_SCALE`、烤图分辨率跟 DPR、震动幅度减半）、
§4.3 补偿 2（锁定目标出画时的边缘箭头）、§8.2 `smoke-touch.mjs`。
性能这一节要在真机上测才有意义，无头 SwiftShader 的帧率说明不了问题；
当前 390×844 无头下 rAF 自计 35fps。
