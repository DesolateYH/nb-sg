# W3-T2 地形、天气与环境：5 轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w3`
- 基线分支：`iterate/2026-11-06-20x3`
- 范围：`client/render/ground.ts`、`tiles.ts`、`water.ts`、`sky.ts`、`ambient.ts`、
  `weather.ts`、`light.ts`、`postfx.ts`、`shadow.ts`、`grain.ts`、`noise.ts`、`blink.ts`、
  `shared/weather.ts` 与本任务专用测试。
- 依赖：主仓库 `node_modules` 已软链，未升级。

## 第 1 轮：飘物层写死 1280×720，大屏上只铺中间一块

类型：产品缺陷修复（空气层覆盖范围）。

审计依据：`client/main.ts` 用 `Phaser.Scale.RESIZE`，画布等于窗口尺寸，摄像机视野
跟着窗口一起变大。而 `ambient.ts` 把回绕跨度写死成 `SPAN_X = 1280*1.6`、
`SPAN_Y = (720/Y_SCALE)*1.6`，数量写死 54 颗 / 5 块。2560×1440 的窗口下：

- 飘物只铺中间 2048×1920，屏幕左右各 256px、上下各 240px 完全没有飘尘；
- 数量不变而面积变成 4 倍，密度掉到 1/4。

新增 `tests/ambientViewport.test.ts`：用带 `scene.scale` 的 Graphics 替身构造
`Ambient`，断言大视口下飘物散布超过基准半宽、且密度与基准视口一致。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/ambientViewport.test.ts
Test Files  1 failed (1)
Tests       2 failed | 1 passed (3)
```

失败为 `expected 955.36... to be greater than 1024`（散布仍按基准视口）与
密度 `3.43e-6` 低于基准 `1.03e-5` 的 75%。

最小修复：`ambient.ts` 增加 `viewportSpan()`，从 `cloudG.scene.scale` 读当前视口
（拿不到时退回基准值）；构造时按视口跨度撒开并按面积同比放大数量
（`Math.max(基准数, round(基准数 × area/baseArea))`，小窗口保持基准数量）；
`update()` 每帧重读视口，RESIZE 拉伸时跨度跟着变。基准视口下数量与跨度与原来
完全一致（测试钉住 54 颗）。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/ambientViewport.test.ts tests/ambient.test.ts
Test Files  2 passed (2)
Tests       14 passed (14)
```

变更文件：`client/render/ambient.ts`、`tests/ambientViewport.test.ts`、本日志。

## 第 2 轮：贴图切块在小数上限下切出超过上限的块

类型：产品缺陷修复（切块契约）。

审计依据：`tiles.ts` 的 `tileGrid` 文档写「每块的边长都不超过 max」，但
`splitAxis` 直接拿 max 算块数：`n = ceil(total / max)`。块长是整数
（`floor(total/n)` 再摊余数），小数 max 会切出超过 max 的块 ——
`tileGrid(5, 5, 2.5)` 切出 3+2，其中 3 > 2.5；`tileGrid(13, 3, 1.1)` 切出 2 > 1.1。
生产调用方传的是整数 800（`MAX_BAKE_TILE`），所以线上观测不到，但这是
`2b86778` 那轮「宽高非法」修补留下的同一类缺口。

在 `tests/tiles.test.ts` 补一条小数上限的回归（含与生产同量级的 800.5）。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/tiles.test.ts
Test Files  1 failed (1)
Tests       1 failed | 19 passed (20)
```

失败为 `max=1.1 13×3 切出 2: expected 2 to be less than or equal to 1.1`。
（首轮红还暴露了测试自身的一个问题：对 4800×2880 用 max=1.1 会合法地切出
1380 万块，测试卡死；已把小上限限定在小尺寸上，产品行为不变。）

最小修复：`splitAxis` 用 `cap = max(1, floor(max))` 算块数。max 为整数时
`floor(max) === max`，切法与原来逐块一致；max 为小数时每块 ≤ floor(max) ≤ max。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/tiles.test.ts
Test Files  1 passed (1)
Tests       20 passed (20)

npm run typecheck
exit 0
```

变更文件：`client/render/tiles.ts`、`tests/tiles.test.ts`、本日志。

## 第 3 轮：乱石岗的地被物与古迹带共用碎砖瓦片

类型：产品缺陷修复（第四带语言）。

审计依据：`4b50b3c`（第四带「乱石岗」）的提交说明与 `scripts/genmap.mjs` 都写明
「乱石岗的语言只有一种：石头……没有断墙、没有水、没有井与马桩 —— 那些都意味着
『有人来过』，而这一带要说的正是没人来过」，道具池也只有枯木与断碑。`foliage.ts`
与 `Sprites.ts` 都为乱石岗单独配了样式，唯独 `ground.ts` 的 `groundItem` 是
`if (bamboo) … if (creek) …` 之后直接落到古迹带那一支 —— 乱石岗因此被撒了一片
暖色碎砖与瓦片（`Record<Terrain, …>` 那几张表都配了，这个 if 链不是表，就漏了）。

新增 `tests/groundScree.test.ts`：用 `vi.mock('phaser')` 与记录绘制指令的
Graphics 替身跑真实 `drawGroundDetail`，把每条绘制指令的位置换算回世界坐标，
断言**深入乱石岗 90px 以上**的地方没有碎砖/瓦片色号（`BRICK*` / `TILE*`）。
90px 的门限是为了排除既有的交界渗色（`terrainNear` 给交界带留的 ±55px 抖动、
铺石格转角判定、碎石堆半径），那些不是本轮要治的东西。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/groundScree.test.ts
Test Files  1 failed (1)
Tests       1 failed (1)
```

失败为「乱石岗里出现 4801 处人造碎料（碎砖/瓦片）」。

最小修复：`ground.ts` 给乱石岗单独一支 —— 新增 `stoneChip`（与碎砖同形制、
青灰系）与 `screePebble`（与溪谷卵石同形制、青灰系），乱石岗的地被物改为
碎石片 / 青灰卵石 / 少量荒草；色号与 `Sprites.ts` 给乱石岗圆石用的
`0x3f4547` / `0x77807f` 同一套。古迹带那一支不动。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/groundScree.test.ts
Test Files  1 passed (1)
Tests       1 passed (1)

npm run typecheck
exit 0
```

截图对照（`--at 3900,3900`，乱石岗）：修复前外环撒的是暖色砖瓦片，修复后是
青灰碎石，与乱石岗的圆石、地面色同一套。

变更文件：`client/render/ground.ts`、`tests/groundScree.test.ts`、本日志。

## 第 4 轮：溪水泡沫只画了朝镜头那一条长边

类型：产品缺陷修复（注释与实现不一致）。

审计依据：`water.ts` 的泡沫段注释写「只画顺流那两条长边，短边（上下游端口）
不画」，但代码只画了朝镜头那一条（水平溪画下边缘、垂直溪画右边缘），另一条
长边干干净净。俯视角下两条岸都看得见，只画一条读作「只有近岸起泡沫」。

新增 `tests/waterDraw.test.ts`：用记录绘制指令的 Graphics 替身跑真实
`drawCreek`，按「与长边平行的水平/垂直线」数两条长边上的泡沫（尾波是斜线，
不会混进来）。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/waterDraw.test.ts
Test Files  1 failed (1)
Tests       2 failed (2)
```

两条长边的泡沫计数都是 0（远岸一条都没有）。

最小修复：`water.ts` 在同一个 t 上把两条长边一起画（水平溪补上边缘、垂直溪补
左边缘）。同一处 t 共用一次 `rng()` 跳过判定，**rng 调用次数不变**，下游的芦苇、
尾波等随机序列与原来逐一致，画面只在远岸多一排泡沫。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/waterDraw.test.ts tests/water.test.ts
Test Files  2 passed (2)
Tests       18 passed (18)

npm run typecheck
exit 0
```

截图对照（`--at 1500,2060 --zoom 2`）：修复后两条长边都有断续的泡沫线。

变更文件：`client/render/water.ts`、`tests/waterDraw.test.ts`、本日志。

## 第 5 轮：环境层场景回归审计（未修复产品代码，另校准一处注释）

类型：审计 / 测试强化，未修复产品代码。

审计依据：地面细节、溪水、天气、贴图流式这四层都是「画出来才知道对不对」的，
除了零散几条纯函数测试外没有整层的兜底。本轮把能在 node 里断言的部分一次钉住，
全部为**既有行为的表征**，测试直接通过，没有红灯，也没有改产品行为。

新增 `tests/renderEnvironmentAudit.test.ts`（9 条）：

- 地面细节跑两次绘制指令逐条相同（「每次打开画面长得一样」）；
- 地面细节与全部溪水障碍：所有坐标有限、矩形/椭圆宽高为正；
- 四条地带都至少有一次绘制（没有空白带）；
- 同一 seed 同一条溪水的绘制指令逐条相同；
- 天气层在 7 种视口（1×1 到 5000×100）× 4 个时刻 × 5 种天气/强度下不产生
  非有限坐标，且正常视口下确实画了点什么（守卫不能把整层吞掉）；
- 图内任意视野都被 `tileWanted` 选中的砖块正好铺满（面积相等），且紧贴视野
  外沿的那块在、再远一块不在（常驻块数不会无上限地涨）。

另校准 `ground.ts` 一处注释：原文写「2400×2400 的图，一屏占 16%，所以一屏里
有三十来块色斑、七十来簇地被物」——图早已放大到 4800×4800，而数量是知情地
没有跟着翻（现在约 15 块 / 29 簇）。注释改成实量并写明为什么**不**翻倍
（绘制指令已六万多条，还要按 24 块贴图各重放一遍，开局烘烤卡顿会翻倍）。
产品数值未动。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/renderEnvironmentAudit.test.ts tests/groundScree.test.ts
Test Files  2 passed (2)
Tests       10 passed (10)

npm run typecheck
exit 0
```

变更文件：`tests/renderEnvironmentAudit.test.ts`、`client/render/ground.ts`（仅注释）、本日志。

## 收尾验证

```text
npx vitest run --maxWorkers=1 tests/ambientViewport.test.ts tests/ambient.test.ts \
  tests/groundScree.test.ts tests/waterDraw.test.ts tests/water.test.ts \
  tests/renderEnvironmentAudit.test.ts tests/tiles.test.ts tests/shadow.test.ts \
  tests/postfx.test.ts tests/sky.test.ts tests/weather.test.ts tests/weatherDraw.test.ts \
  tests/blink.test.ts tests/light.test.ts tests/noise.test.ts tests/cellFalloff.test.ts
Test Files  16 passed (16)
Tests       192 passed (192)

npm run typecheck
exit 0

git diff --check
exit 0
git diff --check HEAD~5..HEAD
exit 0
```

（按任务要求未跑全量，交给协调会话集中跑；`scripts/shot.mjs` 在第 3、4 轮各重新构建
并截图确认过画面，构建也是通的。）

## 本地提交

| 轮次 | 类型 | 提交 |
| --- | --- | --- |
| 1 | 飘物回绕区间按真实视口 | `0783fbc` |
| 2 | 贴图切块小数上限 | `f54c642` |
| 3 | 乱石岗地被物 | `37cc53c` |
| 4 | 溪水两条长岸泡沫 | `9d7ec3a` |
| 5 | 环境层场景回归审计 | `631b7c9` |

## 变更文件汇总

- `client/render/ambient.ts`：新增 `viewportSpan()`；回绕跨度与数量按当前视口算，
  `update()` 每帧重读视口。基准视口（1280×720）下行为与原来完全一致。
- `client/render/tiles.ts`：`splitAxis` 用 `floor(max)` 算块数。
- `client/render/ground.ts`：新增 `stoneChip` / `screePebble` 与 `groundItem` 的
  乱石岗分支；校准密度注释。
- `client/render/water.ts`：两条长岸都画泡沫（rng 序列不变）。
- `tests/ambientViewport.test.ts`、`tests/groundScree.test.ts`、
  `tests/waterDraw.test.ts`、`tests/renderEnvironmentAudit.test.ts`：新增。
- `tests/tiles.test.ts`：补小数上限回归。
- `docs/iterations/2026-11-10/subtask-w3-t2.md`：本日志。

## 遗留风险与范围外发现

- **`client/render/Actors.ts` 的眨眼/呼吸 seed（W3-T1 所有权，未改）**：
  `drawMob` 里 `const seed = Math.floor((p.t % 1) * 997)`，而 `p.t` 是秒、每帧都在
  前进，所以 seed 每帧都变。`blinkOpen` 的周期与相位因此每帧重排：实测 10 秒里
  出现 22 次**单帧**闭合、眼睛最多只闭到 8%（从不真正眨眼）；`breathe` 的相位
  也一样每帧跳，躯干半径每帧抖 ±0.7px。`tests/blink.test.ts` 只测**常数 seed**，
  所以这条一直漏着。修法在 `Actors.ts`（seed 改成按怪 id 的稳定值），超出本任务
  文件范围，报协调会话。
- **`client/render/Sprites.ts` 的障碍材质（W3-T1 所有权，未改）**：生成器用来
  填平孤岛的 32×32「碎石」（`shared/map.ts` 注释「填平墙角孤岛的碎石」）按
  「形状 × 地带」被当成溪水（creek 环 5 处 32×32 小水塘）或村舍（bamboo 环 2 处
  小房子）。材质判定在 `Sprites.ts`，超出本任务范围。
- **`scripts/genmap.mjs` 的主溪是一串水塘**：生成器注释写「段数从 13 加到 24……
  读作一串水塘而不是一条溪」，但按当前角度步长与段厚，相邻段在弧的陡段仍有
  44~54px 的陆地缺口（截图可见）。地形生成不在本任务范围，且任务禁止改生成地形。
- **`ambient.ts` 数量按构造时的视口决定**：窗口中途拉伸时数量不变（只有跨度变），
  密度会跟着变；这是有意的简化，避免重建粒子数组。
- **`ground.ts` 地面细节密度**：数量维持 220/440 未动（注释已校准并写明取舍）。
  若以后要把一屏密度补回 2400 那版的水平，绘制指令会翻倍、开局烘烤卡顿也跟着
  翻倍，需要一并评估。
- **交界带的既有渗色**：`terrainNear` 的 ±55px 抖动、铺石格转角判定、碎石堆半径
  都会让边界两侧的元素越过边界线一点，第 3 轮的测试用 90px 门限排除了它们。
  若以后要把交界做得更干净，那是另一件事。
