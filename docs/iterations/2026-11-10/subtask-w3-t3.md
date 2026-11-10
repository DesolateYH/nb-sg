# W3-T3 场景道具与植被：5 轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w3`
- 基线分支：`iterate/2026-11-06-20x3`
- 范围：`client/render/props.ts`、`house.ts`、`ruinwall.ts`、`steles.ts`、
  `foliage.ts`、`bamboo.ts`、`bambooLayout.ts`、`gatherNodes.ts`、`npc.ts`、
  `waystation.ts`、`project.ts`、`scorch.ts`、`tracks.ts`、`rim.ts` 与本任务专用测试。
- 依赖：主仓库 `node_modules` 已软链，未升级。

## 第 1 轮：村舍的门会滑到窗底下

类型：产品缺陷修复（门 / 窗摆放重叠）。

审计依据：`house.ts` 的窗固定在右端（`wx = o.x + o.w - 30`，宽 16，带一圈
`strokeRect(wx-1, …, 18, 14)` 的框），门的位置是随机的
（`doorX = o.x + 8 + rng() * (o.w - doorW - 16)`，门楣比门洞每边宽出 3px）。
原实现没有把窗让开：门洞右缘最大到 `o.x + o.w - 8`，而窗框左沿在
`o.x + o.w - 31`，两者可以重叠 23px 以上。窗画在门之上，读作「门上开了一扇窗」。

真实地貌里开窗的院子有两间（`o.w > 90`），默认 `drawScenery` 的 rng 序列下
恰好没命中，但摆放规则本身允许重叠——用一批种子跑真实 `drawHouse` 就能复现。

新增 `tests/houseDoorWindow.test.ts`：用记录绘制指令的 Graphics 替身跑真实
`drawHouse`，按色号 + 尺寸把门洞（`0x241d17`，宽 15）与窗洞（`0x2b241c`，
16×12）两个矩形找出来，断言它们不相交。院子**从 `shared/map.ts` 现算**
（内环矩形障碍、排除 32×32 填角碎石），不写死坐标。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/houseDoorWindow.test.ts
Test Files  1 failed (1)
Tests       2 failed | 1 passed (3)
```

失败为「一批种子下门与窗都不相交」在 seed 3 命中：门 `1118.6,635.56` 与
窗 `1114,637.24` 相交；以及「门的移动范围」用例（修复前范围 89px，修完要仍
够宽）。首轮红还暴露了测试自身的一个坑：直接用 1、2、3… 当 LCG 种子时，
LCG 第一拍 `s·a + c` 被常数项主导，1..200 的输出几乎一样（实测只差 0.007），
门全挤在一处。改成先对种子做一次整数 hash（`seedOf`）才有真正的散布。

最小修复：`house.ts` 给门加右界——有窗时门洞右界收到「窗框左沿 − 4px 间隙 −
门楣右挑 3px」，没窗时沿用原来的余量（门楣右沿离角柱左沿 1px）。开窗的屋子
门范围从 `o.w-31` 收到 `o.w-53`（96 宽的屋子从 65px 收到 43px，仍然够摆），
不开窗的屋子逐像素不变。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/houseDoorWindow.test.ts tests/house.test.ts
Test Files  2 passed (2)
Tests       13 passed (13)

npm run typecheck
exit 0
```

变更文件：`client/render/house.ts`、`tests/houseDoorWindow.test.ts`、本日志。

## 第 2 轮：驿站贴图左边界裁掉拴马桩的绳盘

类型：产品缺陷修复（RenderTexture 边界裁剪）。

审计依据：`waystation.ts` 把「幡 + 拴马桩」烤成一块 RenderTexture，边界是
`BOUNDS = { left: -40, right: 46, top: -104, bottom: 16 }`。拴马桩摆在
`def.x - 22`，而 `props.hitchingPost` 的拴绳盘绕圈在
`ex = sx + side*(16 + rng()*8)`，绳圈椭圆半径 5.5、描边 0.6。实测种子
`0x51ed270b` 下 `side = -1`，绳圈左沿落在 `def.x - 47.5`，比贴图左沿
`def.x - 40` 还左出 7.5px——绳圈被裁掉一截。九座驿站全用同一个种子，
所以九座全部被裁。

`tests/sprites.test.ts` 兜住了 `drawScenery` 的贴图边界，但 NPC 层与驿站层
有各自的 BOUNDS，从来没被断言过。

新增 `tests/scenerySpriteClip.test.ts`：用 `vi.mock('phaser')` 提供
`Geom.Point` / `Math.Vector2` 最小实现（`props.ts` 的 `new Phaser.Geom.Point`
是运行时值，不 mock 就 import 不了），再用记录绘制指令的 Graphics 替身和记录
贴图尺寸的 renderTexture 替身，断言 `NpcLayer` 三位与 `WaystationLayer` 九座
的全部几何都落在自己的贴图边界内。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/scenerySpriteClip.test.ts
Test Files  1 failed (1)
Tests       1 failed | 1 passed (2)
```

失败为九座驿站的 `strokeEllipse`（绳圈）左沿超出贴图左沿 7px，例如
`{"x0":2523.14,"x1":2534.14} outside rt {"x":2530,"w":86}`。`NpcLayer` 那条
通过（它的三种道具都收在 ±56 内）。

最小修复：`waystation.ts` 的 `BOUNDS.left` 从 -40 放宽到 -54（绳圈最左
`def.x - 47.5`，留 6.5px 余量）。右边界 46 不动（幡右沿 `def.x + 34`，
还有 12px 余量）。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/scenerySpriteClip.test.ts
Test Files  1 passed (1)
Tests       2 passed (2)

npm run typecheck
exit 0
```

变更文件：`client/render/waystation.ts`、`tests/scenerySpriteClip.test.ts`、本日志。

## 第 3 轮：九座驿站共用一个随机种子，长得一模一样

类型：产品优化（随机形态失效）。

审计依据：`waystation.ts` 给每座驿站的拴马桩传的都是
`makeRng(0x51ed270b)`——同一个种子重置九次。而 `props.hitchingPost` 的随机
是专门做的（绳往哪边垂、垂多远、桩多高），共用一个种子把这三点全废了：
九座驿站的绳圈都落在同一个相对偏移上（实测 -41.36）。

`banner` 本身是确定的（幡的形制不需要随机），所以九座的区别只剩名字牌。
这不是「同一类建筑长得一样」的问题——随机接口就在那里，只是没接上。

在 `tests/scenerySpriteClip.test.ts` 里补两条：绳圈偏移至少有两种
（绳圈是驿站贴图里唯一的 `strokeEllipse`，它的 x 相对 `def.x` 的偏移就是
形态指纹）；以及同一座每次构建都逐像素一样（确定性不能为了多样性丢掉）。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/scenerySpriteClip.test.ts
Test Files  1 failed (1)
Tests       1 failed | 3 passed (4)
```

失败为「九座绳圈偏移一样：-41.36, -41.36, …」（九座全同）。

最小修复：`waystation.ts` 新增 `seedOf(id)`（对 id 做整数 hash），
`makeRng(seedOf(def.id))`。种子仍然是从 id 现算的确定值，所以每座依旧
「每次打开都长得一样」，只是彼此不同。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/scenerySpriteClip.test.ts
Test Files  1 passed (1)
Tests       4 passed (4)

npm run typecheck
exit 0
```

变更文件：`client/render/waystation.ts`、`tests/scenerySpriteClip.test.ts`、本日志。

## 第 4 轮：场景绘制几何审计 + 院子 fixture 现算化

类型：审计 / 测试强化，未修复产品代码。

审计依据：这一层（道具 / 村舍 / 断墙 / 界碑 / 竹丛 / 采集点）只有零散的纯函数
测试（`wallProfile` / `roofLines` / `steleSites` / `strengthAt` / `Scorch`），
**绘制函数本身**长期没有兜底——而绘制最怕的是 NaN / Infinity：一条坐标坏了
整个物件就静默消失，画面上只是「少了一个东西」，没有任何报错。

另有一条：`tests/house.test.ts` 的 `HOUSES` 写死着四个坐标，注释却写着
「中心村真实的六间院落尺寸，取自 shared/map.ts 的 obstacles」。图从 2400
放大到 4800 之后障碍全搬了家（现图的内环院落是 `x 2224..2596 / y 2216..2570`），
这四个坐标和现图对不上，`roofLines` 的不变量其实一直落在四个无关矩形上。

新增 `tests/sceneryGeometryAudit.test.ts`（7 条）：

- 十二件道具 × 4 个种子：只产生有限几何，且同一 seed 画两次逐条相同；
- 六间真实院子（从 `shared/map.ts` 现算，排除 32×32 填角碎石）：有限几何 + 确定性；
- 每堵真实断墙（现算，约几十堵）：有限几何 + 确定性；
- 竹丛：有限几何 + 确定性；
- 全部界碑：有限几何；
- 四十四处采集点的「长着 / 收完」两态：有限几何。

`tests/house.test.ts` 的 `HOUSES` 改为从 `BAJUN_EAST` 现算，并加一条
「fixture 真的是现图里的内环院落」的断言，防止它再次悄悄过期。

绿阶段（首轮即绿，无产品代码改动）：

```text
npx vitest run --maxWorkers=1 tests/sceneryGeometryAudit.test.ts tests/house.test.ts
Test Files  2 passed (2)
Tests       17 passed (17)

npm run typecheck
exit 0
```

变更文件：`tests/sceneryGeometryAudit.test.ts`、`tests/house.test.ts`、本日志。
