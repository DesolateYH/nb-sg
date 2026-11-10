interface Frame<T> {
  timeMs: number
  items: T[]
}

const MAX_FRAMES = 40 // 40 × 50ms = 2 秒缓冲，足够覆盖 100ms 插值延迟与抖动

/** 对外给出去的实体一律浅拷一层：浅拷够，插值那条路本来也只浅拷 */
function copyItems<T extends { id: string; x: number; y: number }>(items: T[]): T[] {
  return items.map((e) => ({ ...e }))
}

/**
 * 远端实体的延迟插值。
 *
 * 快照按到达时刻入缓冲；渲染时用 `now - INTERP_DELAY_MS` 去缓冲里取样，
 * 在夹住该时刻的两帧之间对 x/y 线性插值，其余字段取较新那帧。
 * 落后 100ms 换来的是远端实体不抖、不瞬移。
 */
export class Interpolator<T extends { id: string; x: number; y: number }> {
  private frames: Frame<T>[] = []

  get bufferSize(): number {
    return this.frames.length
  }

  push(timeMs: number, items: T[]): void {
    this.frames.push({ timeMs, items })
    if (this.frames.length > MAX_FRAMES) {
      this.frames.splice(0, this.frames.length - MAX_FRAMES)
    }
  }

  clear(): void {
    this.frames = []
  }

  sample(renderTimeMs: number): T[] {
    if (this.frames.length === 0) return []
    // 直接返回内部数组/对象的引用，调用方改一下就会把缓冲区一起改掉
    // （调用方按实体 id 反查、排序都是现成的事）。对外一律给副本。
    if (this.frames.length === 1) return copyItems(this.frames[0].items)

    const oldest = this.frames[0]
    const newest = this.frames[this.frames.length - 1]
    if (renderTimeMs <= oldest.timeMs) return copyItems(oldest.items)
    if (renderTimeMs >= newest.timeMs) return copyItems(newest.items)

    let older = oldest
    let newer = newest
    for (let i = 0; i < this.frames.length - 1; i++) {
      if (this.frames[i].timeMs <= renderTimeMs && renderTimeMs <= this.frames[i + 1].timeMs) {
        older = this.frames[i]
        newer = this.frames[i + 1]
        break
      }
    }

    const span = newer.timeMs - older.timeMs
    const t = span > 0 ? (renderTimeMs - older.timeMs) / span : 1

    const olderById = new Map(older.items.map((e) => [e.id, e]))
    return newer.items.map((cur) => {
      const prev = olderById.get(cur.id)
      // 新出现的实体没有历史，直接用当前帧——但**仍然要拷一层**：
      // 直接返回 cur 就是把缓冲区里那个对象的引用递给了调用方
      if (!prev) return { ...cur }
      return { ...cur, x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t }
    })
  }
}
