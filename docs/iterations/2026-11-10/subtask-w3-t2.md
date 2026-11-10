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
