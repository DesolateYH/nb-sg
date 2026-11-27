import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { ERRANDS, errandOf, errandLine, errandPay, isLongErrand, errandIds } from '../shared/worldnpc/npcErrand'

const ids = NPC_PROFILES.map((p) => p.id)
const stations = WAYSTATIONS.map((w) => w.id)

describe('NPC 跑腿委托', () => {
  it('每人都有跑腿委托，站点来自驿站表', () => {
    for (const id of ids) {
      const e = errandOf(id)!
      expect(stations).toContain(e.to)
      expect(e.pay).toBeGreaterThan(0)
    }
  })

  it('errandOf 返回副本，未知给 null', () => {
    const e = errandOf('huolang')!
    e.to = 'nope'
    expect(errandOf('huolang')!.to).not.toBe('nope')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(errandOf(bad)).toBeNull()
      expect(errandLine(bad)).toBe('')
      expect(errandPay(bad)).toBe(0)
      expect(isLongErrand(bad)).toBe(false)
    }
  })

  it('errandIds 覆盖全部', () => {
    expect(errandIds()).toEqual(ids)
  })

  it('errandPay / isLongErrand 一致', () => {
    for (const id of ids) expect(errandPay(id)).toBe(errandOf(id)!.pay)
    const long = ids.find((id) => errandPay(id) >= 50)!
    expect(isLongErrand(long)).toBe(true)
    expect(isLongErrand('nope')).toBe(false)
  })

  it('errandLine 含目的地', () => {
    expect(errandLine('huolang')).toContain(errandOf('huolang')!.to)
  })
})
