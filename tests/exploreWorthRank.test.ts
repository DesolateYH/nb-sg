import { describe, expect, it } from 'vitest'
import { exploreWorthRank } from '../shared/world/exploreWorthRank'
import { POI_RADIUS } from '../shared/world/poiComposition'
import { WAYSTATIONS } from '../shared/waystation'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'

function brute(sx: number, sy: number) {
  const mobs = MOB_SPAWNS.filter((s) => Math.hypot(s.x - sx, s.y - sy) <= POI_RADIUS)
  const elites = mobs.filter((s) => s.elite).length
  const gather = GATHER_NODES.filter((n) => Math.hypot(n.x - sx, n.y - sy) <= POI_RADIUS).length
  return { mobs: mobs.length, elites, gather, score: mobs.length + elites + gather }
}

describe('exploreWorthRank', () => {
  it('只列未踏勘的驿站，已踏勘的不出现', () => {
    const visited = [WAYSTATIONS[0].id, WAYSTATIONS[2].id]
    const rows = exploreWorthRank(visited)
    const ids = rows.map((r) => r.stationId)
    expect(ids).not.toContain(WAYSTATIONS[0].id)
    expect(ids).not.toContain(WAYSTATIONS[2].id)
    expect(ids.length).toBe(WAYSTATIONS.length - 2)
  })

  it('每座驿站的怪、精英、采集与内容分都与暴力统计一致', () => {
    for (const r of exploreWorthRank([])) {
      const w = WAYSTATIONS.find((x) => x.id === r.stationId)!
      const want = brute(w.x, w.y)
      expect(r.mobs).toBe(want.mobs)
      expect(r.elites).toBe(want.elites)
      expect(r.gather).toBe(want.gather)
      expect(r.score).toBe(want.score)
    }
  })

  it('按内容分降序，同分保持驿站表原顺序', () => {
    const rows = exploreWorthRank([])
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1].score).toBeGreaterThanOrEqual(rows[i].score)
      if (rows[i - 1].score === rows[i].score) {
        const a = WAYSTATIONS.findIndex((w) => w.id === rows[i - 1].stationId)
        const b = WAYSTATIONS.findIndex((w) => w.id === rows[i].stationId)
        expect(a).toBeLessThan(b)
      }
    }
  })

  it('脏 visited 不抛错；非数组按全未踏勘', () => {
    const dirty = [null, 3, 'constructor', '__proto__'] as unknown as string[]
    expect(exploreWorthRank(dirty).length).toBe(WAYSTATIONS.length)
    expect(exploreWorthRank('abc' as unknown as string[]).length).toBe(WAYSTATIONS.length)
  })

  it('全部踏勘过时为空', () => {
    expect(exploreWorthRank(WAYSTATIONS.map((w) => w.id))).toEqual([])
  })

  it('text 写明驿站名与内容分，不含 NaN', () => {
    for (const r of exploreWorthRank([])) {
      expect(r.text).toBe(`${r.stationName}：内容分 ${r.score}`)
      expect(r.text).not.toMatch(/NaN|undefined/)
    }
  })
})
