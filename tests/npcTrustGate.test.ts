import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { GATES, gateOf, isUnlocked, gateLine, gateIds, gatesFor } from '../shared/npc/npcTrustGate'

describe('NPC 信任门槛', () => {
  it('每人都有信任门槛表', () => {
    for (const p of NPC_PROFILES) {
      const list = GATES[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const g of list) expect(g.minTrust).toBeGreaterThan(0)
    }
  })

  it('gateOf 返回副本，未知给 null', () => {
    const list = gateOf('huolang')!
    expect(list).toEqual(GATES.huolang)
    list[0].id = '污染'
    expect(gateOf('huolang')![0].id).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gateOf(bad)).toBeNull()
      expect(isUnlocked(bad, 'x', 100)).toBe(false)
      expect(gateLine(bad, 100)).toBe('')
      expect(gateIds(bad)).toEqual([])
      expect(gatesFor(bad, 100)).toEqual([])
    }
  })

  it('isUnlocked 信任够才开', () => {
    const g = GATES.huolang[0]
    expect(isUnlocked('huolang', g.id, g.minTrust)).toBe(true)
    expect(isUnlocked('huolang', g.id, g.minTrust - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isUnlocked('huolang', g.id, bad)).toBe(false)
    }
  })

  it('gatesFor 列已解锁门槛，gateIds 列全部', () => {
    const g = GATES.huolang[0]
    expect(gatesFor('huolang', g.minTrust)).toContain(g.id)
    expect(gateIds('huolang')).toContain(g.id)
  })

  it('gateLine 含已解锁门槛', () => {
    expect(gateLine('huolang', 100).length).toBeGreaterThan(0)
  })
})
