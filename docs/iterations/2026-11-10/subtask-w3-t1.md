# W3-T1 渲染核心与状态表现：5 轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w3`
- 基线分支：`iterate/2026-11-06-20x3`（HEAD `59aa86c`）
- 范围：`client/render/Actors.ts`、`Sprites.ts`、`Effects.ts`、`Backdrop.ts`、`eliteAura.ts`、
  `statusAura.ts`、`statusIcons.ts`、`hpbar.ts`、`castCharge.ts`、`cursor.ts`、`dropIcon.ts`、`labels.ts`
  与本任务专用测试。
- 依赖：主仓库 `node_modules` 已软链，未升级。

## 第 1 轮：道具贴图框装不下鹿角栅 / 营帐拉绳 / 断碑倒板

类型：产品缺陷修复（RenderTexture 裁剪）。

审计依据：`Sprites.propBounds` 给所有道具一个统一贴图框（`sx±58, groundSy-152..+30`），
注释与 `docs/superpowers/specs/2026-08-24-visual-fidelity-design.md` 都声称它「够大」。
实测三种道具的绘制范围超出这个框：

| 道具 | 实测 x 范围 | 实测 y 范围 |
| --- | --- | --- |
| `antlerFence` | ±66（阴影椭圆） | -50..+7.4 |
| `armyTent` | -59.9..+59.7（拉绳地钉） | -76.9..+10.3 |
| `brokenStele` | -13..+65.5（倒地那截） | -37..+38.6 |

超出部分会被 RenderTexture 直接裁掉：鹿角栅的阴影两端、营帐的拉绳桩、断碑倒板的
尖端在画面上缺一块。

先新增 `tests/sprites.test.ts`：用 `vi.mock('phaser')` 让 `Sprites.ts` 能在 node 里导入，
给一个记录绘制指令的 Graphics 替身，遍历 `BAJUN_EAST` 的全部场景元素，断言每一件
画进自己 RenderTexture 的几何都落在该贴图的边界内。

红阶段（修复前真实执行）：

```text
npx vitest run --maxWorkers=1 tests/sprites.test.ts
Test Files  1 failed (1)
Tests       1 failed (1)
```

失败为 `clipping: fillPoints ... outside rt ...`（断碑倒板超出道具框）。

最小修复：只改 `Sprites.propBounds` 的框尺寸（`sx±68, groundSy-130..+42`，即 136×172），
让三种超框道具完整落进去；不改任何道具画法、不改摆放逻辑、不改贴图数量。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/sprites.test.ts
Test Files  1 passed (1)
Tests       1 passed (1)
```

变更文件：`client/render/Sprites.ts`、`tests/sprites.test.ts`、本日志。

## 第 2 轮：随机道具摆放净空只有 26px

类型：产品缺陷修复（道具穿模）。

审计依据：`Sprites.propItems` 的随机摆放用 `blocked(map, x, y, 26)` 判断落点是否落在
障碍里，注释说「位置落在障碍里就丢掉（道具不参与碰撞，穿模只是难看）」。但最宽的道具
`antlerFence` 阴影半径 66px、`brokenStele` 倒板横向 65px，26px 的净空远不够。

在 `tests/spenery.test.ts` 同款替身下遍历 `drawScenery` 产出的全部道具贴图，断言每件
道具的中心离任何障碍都大于 66px。

红阶段：

```text
npx vitest run --maxWorkers=1 tests/sprites.test.ts
Test Files  1 failed (1)
Tests       1 failed (1)
```

失败列出 9 个落点离障碍不足 66px 的道具（如 `(3438,1429)`、`(1508,1952)`）。

最小修复：把摆放净空从 26 提到 70（略大于最宽道具的 66），摆放次数上限 900 不变。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/sprites.test.ts
Test Files  1 passed (1)
Tests       2 passed (2)
```

变更文件：`client/render/Sprites.ts`、`tests/sprites.test.ts`、本日志。

## 第 3 轮：两道地面深度的风味特效被画在半空

类型：产品缺陷修复（特效高度）。

审计依据：`Effects.classFlourish` 统一用 `sy = screenY(y, FX_LIFT)`（FX_LIFT=24）作为
风味层高度，但其中两道效果自己声明的是地面深度 `DEPTH_FX_GROUND`：

- 豪杰的地裂（`setPosition(x, sy).setDepth(DEPTH_FX_GROUND)`）
- 阴阳士的焦痕（`scene.add.ellipse(x, sy, ...).setDepth(DEPTH_FX_GROUND)`）

深度是地面、位置却抬高 24px，结果是地裂和焦痕浮在人腰上。

先新增 `tests/effects.test.ts`：用 `vi.mock('phaser')` 与场景替身调用真实
`playCastEffect`，断言阴阳士狂炎涌的焦痕椭圆 y 等于落点的地面投影，豪杰霸王斧的
地裂 Graphics 位置 y 等于落点的地面投影。

红阶段：

```text
npx vitest run --maxWorkers=1 tests/effects.test.ts
Test Files  1 failed (1)
Tests       2 failed (2)
```

失败为 `expected 276 to be close to 300`（差 24 = FX_LIFT）。

最小修复：在 `classFlourish` 里另算 `const gy = screenY(y)`，地裂与焦痕改用 `gy`；
其余身体高度的特效不动。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/effects.test.ts
Test Files  1 passed (1)
Tests       2 passed (2)
```

变更文件：`client/render/Effects.ts`、`tests/effects.test.ts`、本日志。

## 第 4 轮：同强度同画法的状态光环取舍与注释承诺不一致

类型：产品缺陷修复（确定性取舍）。

审计依据：`statusAura.auraFor` 的注释写「并列时按 id 定序」，代码却按颜色数值
（`cur.color <= def.color`）取舍。颜色是任意的，导致同强度多条同类状态（如追魂 +
中毒，都是 dot、强度 0.55）显示哪一种颜色取决于色值大小，而不是稳定的 id。

在 `tests/statusAura.test.ts` 增加回归：给定同类同强度的 `shehun` 与 `zhongdu`，
按注释应当取 id 较小的 `shehun` 的颜色。

红阶段：

```text
npx vitest run --maxWorkers=1 tests/statusAura.test.ts
Test Files  1 failed (1)
Tests       1 failed | 18 passed (19)
```

最小修复：`Aura` 增加 `id` 字段，并列时按 id 比较；不改强度主判据与优先级。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/statusAura.test.ts
Test Files  1 passed (1)
Tests       19 passed (19)
```

变更文件：`client/render/statusAura.ts`、`tests/statusAura.test.ts`、本日志。

## 第 5 轮：渲染核心几何的回归审计（未修复产品代码）

类型：审计 / 测试强化，未修复产品代码。
审计依据：`Actors.ts`、`Effects.ts` 因按值导入 Phaser 而无法在 node 单测，长期没有
几何回归。用 `vi.mock('phaser')` 提供 `Geom.Point` / `Math.Vector2` 与 Graphics 替身后，
可以在 node 里直接断言：

- `ActorAnim` 的 run/swing 始终落在 0..1，落地相位交替；
- `drawPlayer` / `drawMob` 对全部职业、怪种、朝向、动作、闪白产生有限几何；
- `drawProjectile` 对全部弹丸与相位产生有限几何；
- `drawCastTelegraphs` 的地面 AoE 预警圈正好是 `clampToRange` 的落点与 `spec.radius`；
- `drawSlamTelegraph` 的收缩环半径等于 `radius * left / total`。

绿阶段：

```text
npx vitest run --maxWorkers=1 tests/renderGeometry.test.ts
Test Files  1 passed (1)
Tests       9 passed (9)
```

变更文件：`tests/renderGeometry.test.ts`、本日志。

## 收尾验证

```text
npx vitest run --maxWorkers=1 tests/sprites.test.ts tests/effects.test.ts tests/statusAura.test.ts tests/renderGeometry.test.ts tests/castCharge.test.ts tests/cursor.test.ts tests/dropIcon.test.ts tests/eliteAura.test.ts tests/hpbar.test.ts tests/labels.test.ts tests/statusIcons.test.ts
Test Files  11 passed (11)
Tests       109 passed (109)

npm run typecheck
exit 0

git diff --check
exit 0

npm run build
✓ built in 502ms（exit 0）
```

## 本地提交

| 轮次 | 类型 | 提交 |
| --- | --- | --- |
| 1 | 道具贴图框裁剪 | `ec93ed3` |
| 2 | 随机道具摆放净空 | `4c3df84` |
| 3 | 地裂/焦痕高度 | `2ec8816` |
| 4 | 状态光环并列取舍 | `658c539` |
| 5 | 渲染几何回归审计 | `a7cae5a` |

## 变更文件汇总

- `client/render/Sprites.ts`：`propBounds` 框尺寸；随机摆放净空 26 → 70。
- `client/render/Effects.ts`：`classFlourish` 的地裂/焦痕改用地面投影。
- `client/render/statusAura.ts`：`Aura` 增加 `id`；并列按 id 定序。
- `tests/sprites.test.ts`、`tests/effects.test.ts`、`tests/renderGeometry.test.ts`：新增。
- `tests/statusAura.test.ts`：新增并列取舍回归。
- `docs/iterations/2026-11-10/subtask-w3-t1.md`：本日志。

## 遗留风险

- 弹丸技能（阴阳士/仙术士/唤灵/游侠的技能栏招式）的出膛闪光与风味层沿 `fx.facing`
  绘制，而 `shared/sim.ts` 的 `applyCommand` 只对普攻和带落点的招式更新 facing，
  技能弹丸的实际方向是朝锁定目标的。站在原地朝反方向按技能时，出膛闪光会画在背后。
  修复需要 `shared/sim.ts`（W1-T3 所有权）或协议带目标方向，超出本任务文件范围，
  已报协调会话。
- `Sprites.propBounds` 的框尺寸按当前三种超框道具的实测范围放大；若以后新增更宽的
  道具，需要重新测量。`tests/sprites.test.ts` 的贴图边界断言会兜住回归。
- 固定地标「望楼」的落点 `(1508,2054)` 落在中环溪水障碍 `(1390,2017,244,48)` 内，
  画面上是望楼站在水里。它是指定的地标（注释写明放在溪谷渡口），本轮只修了随机
  摆放的净空，没有移动地标；若确认要改，需手工挑一个渡口边的落点。
- 固定地标的净空比随机道具小（断碑离圆石 25px、草垛离矩形 55px），是按构图手工
  摆的，本轮的摆放断言只覆盖随机道具。
