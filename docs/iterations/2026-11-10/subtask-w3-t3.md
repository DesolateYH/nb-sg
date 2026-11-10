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
