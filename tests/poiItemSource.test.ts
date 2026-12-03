import { describe, expect, it } from 'vitest'
import { poiItemSource } from '../shared/world/poiItemSource'
import { POI_RADIUS } from '../shared/world/poiComposition'
import { GATHER_NODES } from '../shared/gather'
import { WAYSTATIONS } from '../shared/waystation'

const items = [...new Set(GATHER_NODES.map((n) => n.item))]

function bruteCount(itemId: string, sx: number, sy: number): number {
  return GATHER_NODES.filter(
    (n) => n.item === itemId && Math.hypot(n.x - sx, n.y - sy) <= POI_RADIUS,
  ).length
}

describe('poiItemSource', () => {
  it('非字符串 / 未知 / 原型链键 item 返回空数组', () => {
    for (const bad of [undefined, null, 3, 'nope', 'constructor', '__proto__']) {
      expect(poiItemSource(bad, [])).toEqual([])
    }
  })

  it('每种采集物：列出的驿站与暴力统计一致，且只列计数大于 0 的', () => {
    for (const item of items) {
      const rows = poiItemSource(item, [])
      const want = WAYSTATIONS
        .map((w) => ({ id: w.id, n: bruteCount(item, w.x, w.y) }))
        .filter((r) => r.n > 0)
      expect(rows.map((r) => ({ id: r.stationId, n: r.count })).sort((a, b) => a.id.localeCompare(b.id)))
        .toEqual(want.sort((a, b) => a.id.localeCompare(b.id)))
    }
  })

  it('按处数降序，同数时保持驿站表原顺序', () => {
    for (const item of items) {
      const rows = poiItemSource(item, [])
      for (let i = 1; i < rows.length; i++) {
        expect(rows[i - 1].count).toBeGreaterThanOrEqual(rows[i].count)
        if (rows[i - 1].count === rows[i].count) {
          const a = WAYSTATIONS.findIndex((w) => w.id === rows[i - 1].stationId)
          const b = WAYSTATIONS.findIndex((w) => w.id === rows[i].stationId)
          expect(a).toBeLessThan(b)
        }
      }
    }
  })

  it('visited 只在驿站确实被踏勘过时为 true；脏输入不抛错', () => {
    const item = items[0]
    const rows = poiItemSource(item, [])
    const first = rows[0].stationId
    const got = poiItemSource(item, [first, null, 3, 'constructor'] as unknown as string[])
    expect(got.find((r) => r.stationId === first)!.visited).toBe(true)
    expect(got.filter((r) => r.visited).length).toBe(1)
    expect(poiItemSource(item, 'abc' as unknown as string[])[0].visited).toBe(false)
  })

  it('text 写明驿站名与处数，不含 NaN', () => {
    for (const item of items) {
      for (const r of poiItemSource(item, [])) {
        expect(r.text).toContain(r.stationName)
        expect(r.text).toContain(`${r.count} 处`)
        expect(r.text).not.toMatch(/NaN|undefined/)
      }
    }
  })
})
