# W2-T2 插值、和解与时钟 — 5 轮自我迭代日志

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w2`
- 分支：`DesolateYH/iter-20261110-w2`（基线 `iterate/2026-11-06-20x3`）
- 所有权：`client/net/Interpolator.ts`、`client/net/Reconciler.ts`、`client/net/ServerClock.ts`
- 测试命令：`npx vitest run --maxWorkers=1 <相关文件>`

## 基线

`npx vitest run --maxWorkers=1 tests/interpolator.test.ts tests/reconciler.test.ts tests/serverClock.test.ts tests/recall.test.ts`
→ 4 files / 65 tests passed。`npm run typecheck` 无输出。

---

## 第 1 轮：插值采样对新实体也返回副本（产品修复）

**问题**：`Interpolator.sample` 的注释与 `copyItems` 都写明「对外给出去的实体一律浅拷一层」，
但多帧插值那条路上，**新出现的实体**（旧帧里没有的 id）走的是 `if (!prev) return cur`，
把缓冲区里那个对象的引用直接递给了调用方。调用方改一下（按 id 反查后改字段、排序、
写回缓存），缓冲区里的新帧就被改掉了。单帧与钳位两条路早已修过（`5727cb9`），
这一条是同一个 bug 的漏网之路。

**依据**：`client/net/Interpolator.ts` 的 `sample`；`tests/interpolator.test.ts`
已有「采样结果被调用方改动，不污染缓冲区」与「钳位采样也不向外泄漏内部引用」，
但只覆盖单帧与钳位，没有覆盖多帧插值里的新实体。

**改动**：`if (!prev) return { ...cur }`，与另一条路一样浅拷。

**红**：`npx vitest run --maxWorkers=1 tests/interpolator.test.ts`
→ 1 file failed，1 failed | 15 passed (16)。
**绿**：同命令 + `tests/serverClock.test.ts` → 2 files passed，28 tests passed。
**提交**：`6b1f61c fix(net): 插值采样对新实体也返回副本——调用方改动不再污染远端实体缓冲`

---

## 第 2 轮：远端实体两帧间瞬移直接吸附（产品修复）

**问题**：远端玩家/怪的位置在两帧之间发生**瞬移**时（回城符把玩家拉回中心村、
怪复活回到出生点），`Interpolator` 仍按两帧线性插值，于是画面上是它在 50ms 内
滑过整段距离 —— 回城的人横穿屏幕，刷新的怪从尸体滑回出生点。本地玩家的回城符
早就在 `Reconciler.driftMode` 里按 `DRIFT_SNAP_PX = 240` 吸附，远端实体却没有对应判据。

**依据**：`client/net/Interpolator.ts` 的 `sample`；`client/net/Reconciler.ts` 的
`DRIFT_SNAP_PX`；`server/net.ts` 的 `recall` / `teleport` 与 `shared/sim.ts` 的
`stepMob` 复活分支（同一 id 回出生点）。最快的玩家 220 px/s，一个 tick（50ms）
走 11px；怪更慢，击退初始 180 px/s 一个 tick 也不到 8px。240px 比任何合法位移
都大一个数量级，而回城/复活是几百到几千 px。

**改动**：新增 `SNAP_PX = 240`（与 `DRIFT_SNAP_PX` 同值，两边同口径）；
`sample` 里两帧位移超过该值时直接取新帧位置（仍浅拷）。

**红**：`npx vitest run --maxWorkers=1 tests/interpolator.test.ts`
→ 1 file failed，2 failed | 17 passed (19)（2000px 与 500px 两条瞬移用例）。
**绿**：同命令 + `tests/serverClock.test.ts` → 2 files passed，31 tests passed。
**提交**：`474c04c fix(net): 远端实体两帧间瞬移直接吸附——回城符与复活不再滑过屏幕`

---

## 第 3 轮：ServerClock 丢掉非有限样本（产品修复，低可达性加固）

**问题**：`ServerClock.push` 无条件收样本，`prune` 用 `reduce(..., -Infinity)` 求
最大 offset。一旦 `tick` 或 `localNow` 是 NaN/Infinity，`best` 会变成 `-Infinity`，
`ready` 仍为 true、`now()` 返回 `-Infinity`；`now(NaN)` 更会直接返回 NaN。
采样点 `now() - INTERP_DELAY_MS` 变成非有限值后，`Interpolator.sample` 的所有
比较都不成立，插值位置变 NaN，画面上就是整批远端实体消失/错位。

**依据**：`client/net/ServerClock.ts`；`DEFERRED.md` Lane10 把「ServerClock 非有限入参」
列为可达性弱、defer。当前 `Connection` 已校验 `tick` 是有限数、`localNow` 来自
`performance.now()`，所以生产不可达；但这是类契约上的真实缺陷，且修法只是三行
防御，风险极低。**本轮为低可达性加固，不是当前调用路径上的活跃 bug。**

**改动**：`push` 忽略非有限 `tick`/`localNow`；`now` 收到非有限 `localNow` 返回 null；
`prune` 在样本为空或最大 offset 非有限时把 `best` 置 null。

**红**：`npx vitest run --maxWorkers=1 tests/serverClock.test.ts`
→ 1 file failed，2 failed | 12 passed (14)。
**绿**：同命令 + `tests/interpolator.test.ts` → 2 files passed，33 tests passed。
**提交**：`a102064 fix(net): ServerClock 丢掉非有限样本——一条 NaN 不再把采样点毒成非有限值`

---

## 第 4 轮：服务端 lastMoveIdx 批处理下的和解回归（审计/测试强化，未修复产品代码）

**依据**：`server/net.ts` 的 `lastMoveIdx`：同一批输入里只保留最后一条 `moveTo`，
前面的 `moveTo` 抹成 null。客户端按子步逐条预测，所以连点鼠标时客户端会预测多条
`moveTo`，而服务端只应用最后一条。`tests/reconciler.test.ts` 原有的「被配额抹掉」
用例是随机/单点丢命令，没有复现这个**真实的服务端批处理**行为。

**改动**：只加测试，不动产品代码。新增用例按 3 条一批（`INPUT_SEND_MS / SIM_DT`）
复现服务端的抹除：客户端逐条预测，服务端只应用最后一条 moveTo，每批 ack 后
断言位置、`path` 与权威一致，再走 6 个空子步确认路径没有被恢复成「从纠偏前位置
算出来的」。20 批全绿。

**结果**：`npx vitest run --maxWorkers=1 tests/reconciler.test.ts`
→ 1 file passed，29 tests passed（无 RED，纯回归确认）。
**提交**：`4a3dc0f test(net): 补服务端 lastMoveIdx 批处理下的和解回归——连点鼠标场景不再只靠随机丢包覆盖`

---

## 第 5 轮：插值与和解的瞬移判据同边界（产品修复 + 审计）

**问题**：第 2 轮把 `SNAP_PX` 定成 240 与 `DRIFT_SNAP_PX` 同值，但代码写的是
`> SNAP_PX`，而 `driftMode` 写的是 `>= DRIFT_SNAP_PX`。于是**恰好 240px** 的位移
本地吸附、远端却插值 —— 同一段位移两套口径，正是第 2 轮想消除的不一致。
另外 `Interpolator` 的类注释还停在换轴之前：「快照按到达时刻入缓冲」，与
`ServerClock` 的 tick 时间轴矛盾，也没提瞬移吸附。

**依据**：`client/net/Interpolator.ts` 的 `sample` 与类注释；
`client/net/Reconciler.ts` 的 `driftMode`。

**改动**：`>` 改成 `>=`；更新类注释为「按服务器 tick 折算出的时刻入缓冲」并说明
瞬移吸附；新增 `tests/netInterpolationReconcile.test.ts` 钉住两边边界一致
（240px 都吸附、239.999px 都按连续运动处理）以及吸附路径也返回副本。

**红**：`npx vitest run --maxWorkers=1 tests/netInterpolationReconcile.test.ts`
→ 1 file failed，1 failed | 2 passed (3)（240px 用例在旧 `>` 下得到 120）。
**绿**：同命令 + 其余四个文件 → 5 files passed，75 tests passed。
**提交**：`27ee4e9 fix(net): 插值瞬移判据与本地纠偏同边界——240px 两边都吸附`

---

## 最终验证

- 定向测试：`npx vitest run --maxWorkers=1 tests/interpolator.test.ts tests/reconciler.test.ts tests/serverClock.test.ts tests/recall.test.ts tests/netInterpolationReconcile.test.ts`
  → **5 files / 75 tests passed**。
- `npm run typecheck`（`tsc --noEmit`）→ **无输出，通过**。
- `git diff --check` → **干净**。
- 临时 fuzz/探路测试文件已删除，工作区无未跟踪文件。

## 变更文件

| 文件 | 性质 |
|---|---|
| `client/net/Interpolator.ts` | 产品修复（第 1、2、5 轮） |
| `client/net/ServerClock.ts` | 产品修复（第 3 轮） |
| `tests/interpolator.test.ts` | 测试（第 1、2 轮） |
| `tests/serverClock.test.ts` | 测试（第 3 轮） |
| `tests/reconciler.test.ts` | 测试（第 4 轮） |
| `tests/netInterpolationReconcile.test.ts` | 新增测试（第 5 轮） |
| `docs/iterations/2026-11-10/subtask-w2-t2.md` | 本日志 |

## 本地提交

| 轮 | SHA | 说明 |
|---|---|---|
| 1 | `6b1f61c` | `fix(net): 插值采样对新实体也返回副本——调用方改动不再污染远端实体缓冲` |
| 2 | `474c04c` | `fix(net): 远端实体两帧间瞬移直接吸附——回城符与复活不再滑过屏幕` |
| 3 | `a102064` | `fix(net): ServerClock 丢掉非有限样本——一条 NaN 不再把采样点毒成非有限值` |
| 4 | `4a3dc0f` | `test(net): 补服务端 lastMoveIdx 批处理下的和解回归——连点鼠标场景不再只靠随机丢包覆盖` |
| 5 | `27ee4e9` | `fix(net): 插值瞬移判据与本地纠偏同边界——240px 两边都吸附` |

## 遗留风险

- 第 3 轮是**低可达性加固**：`Connection` 已校验 `tick` 为有限数、`localNow` 来自
  `performance.now()`，生产路径走不到；修的是类契约，不是当前活跃 bug。
- 第 2 轮的 `SNAP_PX = 240` 对**小位移瞬移**（例如不足 240px 的短距复活）仍会插值。
  当前游戏里回城符/驿站是长距位移、怪复活通常在数百 px 以上，240 是「比合法位移
  大一个数量级」的安全线；若以后加入短距位移技能，这个阈值要重新评估。
- 插值缓冲仍假设帧按时间单调入缓冲（WS 有序 + 重连清空，生产成立）；没有额外做
  乱序帧防御。第 4 轮确认了真实服务端批处理下和解收敛，但没有覆盖「快照乱序到达」
  这种协议层不应出现的输入。
- 远端实体的 `dead`/`anim` 等字段仍取较新帧，只有 x/y 参与吸附判断；尸体的滑移
  已由位置吸附覆盖，但「死亡瞬间的朝向/表现」不做插值（现状即如此，未改）。
