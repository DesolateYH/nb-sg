import { describe, expect, it } from 'vitest'
import { poiMobSource } from '../shared/world/poiMobSource'
import { POI_RADIUS } from '../shared/world/poiComposition'
import { MOB_SPAWNS, MOBS } from '../shared/mobs'
import { WAYSTATIONS } from '../shared/waystation'

const types = [...new Set(MOB_SPAWNS.map((s) => s.type))]

function brute(type: string, sx: number, sy: number) {
  const near = MOB_SPAWNS.filter(
    (s) => s.type === type && Math.hypot(s.x - sx, s.y - sy) <= POI_RADIUS,
  )
  return { count: near.length, elites: near.filter((s) => s.elite).length }
}

describe('poiMobSource', () => {
  it('非字符串 / 未知 / 原型链键 type 返回空数组', () => {
    for (const bad of [undefined, null, 5, 'nope', 'constructor', '__proto__']) {
      expect(poiMobSource(bad, [])).toEqual([])
    }
  })

  it('每种怪：列出的驿站与暴力统计（处数、精英数）一致，且只列有怪的', () => {
    for (const type of types) {
      const rows = poiMobSource(type, [])
      const want = WAYSTATIONS
        .map((w) => ({ id: w.id, ...brute(type, w.x, w.y) }))
        .filter((r) => r.count > 0)
      expect(rows.map((r) => ({ id: r.stationId, count: r.count, elites: r.elites })).sort((a, b) => a.id.localeCompare(b.id)))
        .toEqual(want.sort((a, b) => a.id.localeCompare(b.id)))
    }
  })

  it('按只数降序，同数保持驿站表原顺序', () => {
    for (const type of types) {
      const rows = poiMobSource(type, [])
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
    const type = types[0]
    const rows = poiMobSource(type, [])
    const first = rows[0].stationId
    const got = poiMobSource(type, [first, null, 3, 'constructor'] as unknown as string[])
    expect(got.find((r) => r.stationId === first)!.visited).toBe(true)
    expect(got.filter((r) => r.visited).length).toBe(1)
    expect(poiMobSource(type, 'abc' as unknown as string[])[0].visited).toBe(false)
  })

  it('text 写明驿站名、只数与精英数，并带上怪名，不含 NaN', () => {
    for (const type of types) {
      for (const r of poiMobSource(type, [])) {
        expect(r.text).toContain(r.stationName)
        expect(r.text).toContain(`${r.count} 只`)
        expect(r.text).toContain(`精英 ${r.elites}`)
        expect(r.text).toContain(MOBS[type as keyof typeof MOBS].name)
        expect(r.text).not.toMatch(/NaN|undefined/)
      }
    }
  })
})
