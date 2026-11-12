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

/** 两端只要有一端坐标非有限，Math.hypot 就出 NaN，比较恒为 false */
function hasFinitePos(e: { x: number; y: number }): boolean {
  return Number.isFinite(e.x) && Number.isFinite(e.y)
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

  get bufferSize(): number {
    return this.frames.length
  }

  push(timeMs: number, items: T[]): void {
    // 非有限时刻没法参与括号定位：收进来只会污染新旧帧判断（NaN 比较恒假，
    // 采样恒取同一帧），整帧丢弃 —— 与 ServerClock.push 的守门同理。
    if (!Number.isFinite(timeMs)) return
    // 坐标非有限的实体画不出来：留着只会把 NaN 插进采样结果，
    // 在入队时剔掉（等于该帧里它消失，下一有效帧按新出现实体吸附）。
    // 剔完**拷一层**再存：调用方手里还捏着原对象的引用，事后改一下
    // （复用对象、对象池）就会绕过上面的守门直接毒化缓冲。
    const clean = items
      .filter((e) => e != null && Number.isFinite(e.x) && Number.isFinite(e.y))
      .map((e) => ({ ...e }))
    this.frames.push({ timeMs, items: clean })
    if (this.frames.length > MAX_FRAMES) {
      this.frames.splice(0, this.frames.length - MAX_FRAMES)
    }
  }

  clear(): void {
    this.frames = []
  }

  /**
   * 从 fromIdx 出发向两侧找该 id 最近的有限坐标帧。只在遇到非有限坐标的
   * 降级路径上调用，正常采样的热路径不受影响。
   */
  private nearestFinite(id: string, fromIdx: number): T | undefined {
    for (let d = 0; d < this.frames.length; d++) {
      const lo = this.frames[fromIdx - d]
      if (lo) {
        const e = lo.items.find((e) => e.id === id)
        if (e && hasFinitePos(e)) return e
      }
      if (d === 0) continue
      const hi = this.frames[fromIdx + d]
      if (hi) {
        const e = hi.items.find((e) => e.id === id)
        if (e && hasFinitePos(e)) return e
      }
    }
    return undefined
  }

  sample(renderTimeMs: number): T[] {
    if (this.frames.length === 0) return []
    // 直接返回内部数组/对象的引用，调用方改一下就会把缓冲区一起改掉
    // （调用方按实体 id 反查、排序都是现成的事）。对外一律给副本。
    // 只有一帧时没有历史可回退，非有限坐标只能原样返回。
    if (this.frames.length === 1) return copyItems(this.frames[0].items)

    const oldest = this.frames[0]
    const newest = this.frames[this.frames.length - 1]
    // 钳到最旧帧时，最旧帧里非有限坐标的实体向前找最近的有限位置。
    if (renderTimeMs <= oldest.timeMs) {
      return oldest.items.map((cur) => {
        if (!hasFinitePos(cur)) {
          const fb = this.nearestFinite(cur.id, 0)
          if (fb) return { ...fb }
        }
        return { ...cur }
      })
    }
    // 钳到最新帧时，新帧里非有限坐标的实体回退到最近的有限位置：
    // 直接返回 NaN 会污染渲染，这里的回退与插值分支的守门是同一口径。
    if (renderTimeMs >= newest.timeMs) {
      const last = this.frames.length - 1
      return newest.items.map((cur) => {
        if (!hasFinitePos(cur)) {
          const fb = this.nearestFinite(cur.id, last)
          if (fb) return { ...fb }
        }
        return { ...cur }
      })
    }

    let older = oldest
    let newer = newest
    let newerIdx = this.frames.length - 1
    for (let i = 0; i < this.frames.length - 1; i++) {
      if (this.frames[i].timeMs <= renderTimeMs && renderTimeMs <= this.frames[i + 1].timeMs) {
        older = this.frames[i]
        newer = this.frames[i + 1]
        newerIdx = i + 1
        break
      }
    }

    const span = newer.timeMs - older.timeMs
    const t = span > 0 ? (renderTimeMs - older.timeMs) / span : 1

    const olderById = new Map(older.items.map((e) => [e.id, e]))
    return newer.items.map((cur) => {
      const prev = olderById.get(cur.id)
      // 新出现的实体没有历史，直接用当前帧——但**仍然要拷一层**：
      // 直接返回 cur 就是把缓冲区里那个对象的引用递给了调用方。
      // 缺席旧帧也可能是中间掉帧后重现：当前帧损坏时同样向缓冲里找有限位置。
      if (!prev) {
        if (!hasFinitePos(cur)) {
          const fb = this.nearestFinite(cur.id, newerIdx)
          if (fb) return { ...fb }
        }
        return { ...cur }
      }
      // 任一端坐标非有限就不插值：Math.hypot(NaN) >= SNAP_PX 恒为 false，
      // 不守门就会掉进插值算出 NaN 污染渲染。新帧坏了守住上一帧；
      // 夹住的两帧都坏则回退缓冲里最近的有限位置；全缓冲都没有才原样返回。
      // 旧帧坏了、新帧正常则吸附到新帧。
      if (!hasFinitePos(cur)) {
        if (hasFinitePos(prev)) return { ...prev }
        const fb = this.nearestFinite(cur.id, newerIdx)
        if (fb) return { ...fb }
        return { ...prev }
      }
      if (!hasFinitePos(prev)) return { ...cur }
      // 瞬移（回城符、复活）不插值：两帧之间位移达到 SNAP_PX 直接取新位置。
      // 判据与 Reconciler 的 driftMode 同边界（>= 240），两边对「什么算瞬移」
      // 的口径一致。
      if (Math.hypot(cur.x - prev.x, cur.y - prev.y) >= SNAP_PX) return { ...cur }
      return { ...cur, x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t }
    })
  }
}
