import { angleLerp } from '../render/angle'

interface Frame<T> {
  timeMs: number
  items: T[]
}

const MAX_FRAMES = 40 // 40 × 50ms = 2 秒缓冲，足够覆盖 100ms 插值延迟与抖动

/**
 * 两帧之间位移超过这个量就**直接吸附**，不做插值。
 *
 * 与 `Reconciler` 的 `DRIFT_SNAP_PX` 取同一个数：本地玩家纠偏超过 240px
 * 时直接吸附，远端实体插值超过 240px 也该直接吸附，两边对「什么算瞬移」
 * 的判据一致。
 *
 * 240 的安全性：最快的玩家 220 px/s，一个 tick（50ms）走 11px；怪更慢，
 * 击退初始 180 px/s 算上一个 tick 也不到 8px。240px 是「最快的人跑满
 * 1.1 秒」的量，比任何合法位移都大一个数量级，而回城符 / 复活的位移是
 * 几百到几千 px。
 *
 * 不插值的理由：两帧之间瞬移的实体如果还去线性插值，画面上就是用它
 * 在 50ms 内滑过整段距离 —— 回城的人会横穿屏幕，刷新的怪会从尸体
 * 滑回出生点。宁可让它在新位置直接出现。
 */
const SNAP_PX = 240

/** 对外给出去的实体一律浅拷一层：浅拷够，插值那条路本来也只浅拷 */
function copyItems<T extends { id: string; x: number; y: number }>(items: T[]): T[] {
  return items.map((e) => ({ ...e }))
}

/**
 * 远端实体的延迟插值。
 *
 * 快照按**服务器 tick 折算出的时刻**入缓冲（见 ServerClock——用到达时刻会在
 * 主线程卡顿或链路排队时把几帧压进同一毫秒，插值速度爆掉）；渲染时用
 * `now - INTERP_DELAY_MS` 去缓冲里取样，在夹住该时刻的两帧之间对 x/y 线性插值，
 * 其余字段取较新那帧。两帧之间位移超过 SNAP_PX 的实体直接吸附，不插值。
 * 落后 100ms 换来的是远端实体不抖。
 */
export class Interpolator<T extends { id: string; x: number; y: number }> {
  private frames: Frame<T>[] = []
  // 帧一旦入队就不再改写，按帧记住它的 id 索引：同一旧帧被连续多次取样时
  // 只建一次（原来每个渲染帧都为旧帧重建一张 Map）。clear 换掉帧对象即失效。
  private indexByFrame = new WeakMap<Frame<T>, Map<string, T>>()
  // 正常快照时间是单调递增的，反向扫括号才成立。push 只校验有限性，
  // 调用方仍可能塞进乱序时刻；那种情况退回原来的从前往后扫，逐位不变。
  private timesMonotonic = true
  private lastPushedMs = -Infinity

  get bufferSize(): number {
    return this.frames.length
  }

  push(timeMs: number, items: T[]): void {
    // 非有限时刻没法参与括号定位：收进来只会污染新旧帧判断（NaN 比较恒假，
    // 采样恒取同一帧），整帧丢弃 —— 与 ServerClock.push 的守门同理。
    if (!Number.isFinite(timeMs)) return
    if (timeMs < this.lastPushedMs) this.timesMonotonic = false
    this.lastPushedMs = timeMs
    // 坐标非有限的实体画不出来：留着只会把 NaN 插进采样结果，
    // 在入队时剔掉（等于该帧里它消失，下一有效帧按新出现实体吸附）。
    // 剔完**拷一层**再存：调用方手里还捏着原对象的引用，事后改一下
    // （复用对象、对象池）就会绕过上面的守门直接毒化缓冲。
    // 一趟循环同时做守门与浅拷：有限性坐标（AR 性能改动）+ 非空字符串 id
    // （AQ 实体 id 守门，缺/空 id 会在采样 Map 里碰撞顶掉合法实体），
    // 而每个快照到达时都要跑（20Hz × 同屏实体数），一趟免中间数组。
    const clean: T[] = []
    for (const e of items) {
      if (e != null && typeof e.id === 'string' && e.id.length > 0
        && Number.isFinite(e.x) && Number.isFinite(e.y)) clean.push({ ...e })
    }
    this.frames.push({ timeMs, items: clean })
    if (this.frames.length > MAX_FRAMES) {
      this.frames.splice(0, this.frames.length - MAX_FRAMES)
    }
  }

  clear(): void {
    this.frames = []
    this.timesMonotonic = true
    this.lastPushedMs = -Infinity
  }

  private indexOf(frame: Frame<T>): Map<string, T> {
    let idx = this.indexByFrame.get(frame)
    if (!idx) {
      idx = new Map<string, T>()
      for (const e of frame.items) idx.set(e.id, e)
      this.indexByFrame.set(frame, idx)
    }
    return idx
  }

  sample(renderTimeMs: number): T[] {
    if (this.frames.length === 0) return []
    // 直接返回内部数组/对象的引用，调用方改一下就会把缓冲区一起改掉
    // （调用方按实体 id 反查、排序都是现成的事）。对外一律给副本。
    if (this.frames.length === 1) return copyItems(this.frames[0].items)
    // NaN 既不会命中两端钳制、也不会命中括号定位：t 算成 NaN 后每个插值
    // 实体的坐标都是 NaN。退化到最新帧（与 +Infinity 同一口径），但不改变
    // -Infinity 钳到最旧帧的既有行为。
    if (Number.isNaN(renderTimeMs)) {
      return copyItems(this.frames[this.frames.length - 1].items)
    }

    const oldest = this.frames[0]
    const newest = this.frames[this.frames.length - 1]
    if (renderTimeMs <= oldest.timeMs) return copyItems(oldest.items)
    if (renderTimeMs >= newest.timeMs) return copyItems(newest.items)

    let older = oldest
    let newer = newest
    // 帧时间单调递增时，渲染时刻几乎总落在最新一端。从最新端反向找括号，
    // 典型情况下只看一两帧；原来从第 0 帧往后扫，40 帧缓冲每渲染帧要读
    // 近 80 次下标。找不到括号时仍退回最旧/最新两帧，与原来一致。
    if (this.timesMonotonic) {
      for (let i = this.frames.length - 2; i >= 0; i--) {
        if (this.frames[i].timeMs <= renderTimeMs && renderTimeMs <= this.frames[i + 1].timeMs) {
          older = this.frames[i]
          newer = this.frames[i + 1]
          // 正好压在帧边界上时，前后两个括号都命中。旧的从前往后扫取的是
          // 更早那个；这里保持同样的口径，继续往更早的括号找。非边界时刻
          // 第一个命中就停，仍然只看一两帧。
          if (this.frames[i].timeMs !== renderTimeMs) break
        }
      }
    } else {
      // 乱序时刻下「第一个括号」未必在尾部，老实从前往后扫，行为与优化前一致
      for (let i = 0; i < this.frames.length - 1; i++) {
        if (this.frames[i].timeMs <= renderTimeMs && renderTimeMs <= this.frames[i + 1].timeMs) {
          older = this.frames[i]
          newer = this.frames[i + 1]
          break
        }
      }
    }

    const span = newer.timeMs - older.timeMs
    const t = span > 0 ? (renderTimeMs - older.timeMs) / span : 1

    // 直接填 Map 而不是先 items.map() 出 [id,e] 中间数组再喂进去：
    // sample 每渲染帧都跑，那一瞬的数组纯属垃圾（实体数 = 数组长度）。
    const olderById = this.indexOf(older)
    return newer.items.map((cur) => {
      const prev = olderById.get(cur.id)
      // 新出现的实体没有历史，直接用当前帧——但**仍然要拷一层**：
      // 直接返回 cur 就是把缓冲区里那个对象的引用递给了调用方
      if (!prev) return { ...cur }
      // 瞬移（回城符、复活）不插值：两帧之间位移达到 SNAP_PX 直接取新位置。
      // 判据与 Reconciler 的 driftMode 同边界（>= 240），两边对「什么算瞬移」
      // 的口径一致。朝向也一起取新帧——瞬移后不该再慢慢转过去。
      const dx = cur.x - prev.x
      const dy = cur.y - prev.y
      // 欧氏距离不小于任一轴的绝对差：一轴已经越线就必然是瞬移，省下开方。
      // push 已把非有限坐标剔掉，这里 dx/dy 一定是有限数。
      if (Math.abs(dx) >= SNAP_PX || Math.abs(dy) >= SNAP_PX
        || Math.hypot(dx, dy) >= SNAP_PX) return { ...cur }
      const out: T = { ...cur, x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t }
      // 朝向按最短弧插值：两帧快照之间连续转身，跨 ±π 不绕远路。
      // 两边都得是有限数值才动，否则保持新帧值（不把 NaN 注进朝向）。
      // 没有 facing 字段的实体（掉落物等）保持原样，旧契约不破坏。
      const pf = (prev as unknown as { facing?: unknown }).facing
      const cf = (cur as unknown as { facing?: unknown }).facing
      if (typeof pf === 'number' && typeof cf === 'number'
          && Number.isFinite(pf) && Number.isFinite(cf)) {
        (out as unknown as { facing: number }).facing = angleLerp(pf, cf, t)
      }
      return out
    })
  }
}
