import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { REST_PLACES, restOf, restLine, restCount, isRestPlace, restIds } from '../shared/behavior/npcRestPlace'

describe('NPC 歇脚处', () => {
  it('每人都有歇脚处，站点来自驿站表', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const p of NPC_PROFILES) {
      const list = REST_PLACES[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const r of list) expect(ids).toContain(r.place)
    }
  })

  it('restOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(restOf(bad)).toEqual([])
      expect(restLine(bad)).toBe('')
      expect(restCount(bad)).toBe(0)
      expect(isRestPlace(bad, 'cun')).toBe(false)
      expect(restIds(bad)).toEqual([])
    }
    const list = restOf('huolang')
    list.push({ place: 'nope', text: '污染' })
    expect(restOf('huolang')).not.toContainEqual({ place: 'nope', text: '污染' })
  })

  it('restCount / restIds 一致', () => {
    for (const p of NPC_PROFILES) {
      expect(restCount(p.id)).toBe(REST_PLACES[p.id].length)
      expect(restIds(p.id)).toContain(REST_PLACES[p.id][0].place)
    }
  })

  it('isRestPlace 只认真实站点', () => {
    const place = REST_PLACES.huolang[0].place
    expect(isRestPlace('huolang', place)).toBe(true)
    expect(isRestPlace('huolang', 'nope')).toBe(false)
    expect(isRestPlace('huolang', 42)).toBe(false)
  })

  it('restLine 含歇脚处', () => {
    expect(restLine('huolang')).toContain(REST_PLACES.huolang[0].text)
  })
})
