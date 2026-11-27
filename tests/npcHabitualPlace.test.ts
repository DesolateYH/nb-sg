import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { PLACES, placeOf, placeLine, placeFreq, isFrequent, placeIds } from '../shared/worldnpc/npcHabitualPlace'

const ids = NPC_PROFILES.map((p) => p.id)
const stations = WAYSTATIONS.map((w) => w.id)

describe('NPC 常去之地', () => {
  it('每人都有常去之地，站点来自驿站表', () => {
    for (const id of ids) {
      const p = placeOf(id)!
      expect(stations).toContain(p.station)
      expect(p.freq).toBeGreaterThan(0)
    }
  })

  it('placeOf 返回副本，未知给 null', () => {
    const p = placeOf('huolang')!
    p.station = 'nope'
    expect(placeOf('huolang')!.station).not.toBe('nope')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(placeOf(bad)).toBeNull()
      expect(placeLine(bad)).toBe('')
      expect(placeFreq(bad)).toBe(0)
      expect(isFrequent(bad)).toBe(false)
    }
  })

  it('placeIds 覆盖全部', () => {
    expect(placeIds()).toEqual(ids)
  })

  it('placeFreq / isFrequent 一致', () => {
    for (const id of ids) expect(placeFreq(id)).toBe(placeOf(id)!.freq)
    const frequent = ids.find((id) => placeFreq(id) >= 5)!
    expect(isFrequent(frequent)).toBe(true)
    expect(isFrequent('nope')).toBe(false)
  })

  it('placeLine 含站点', () => {
    expect(placeLine('huolang')).toContain(placeOf('huolang')!.station)
  })
})
