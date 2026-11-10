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
