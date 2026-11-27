import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { RELATIONS, ledgerOf, ledgerScore, ledgerLine, isInLedger, ledgerIds } from '../shared/rumor/npcRumorLedger'

const ids = NPC_PROFILES.map((p) => p.id)

describe('传闻总账', () => {
  it('总账条目来自 NPC 档案，无自记', () => {
    expect(Object.keys(RELATIONS).length).toBeGreaterThan(0)
    for (const id of Object.keys(RELATIONS)) {
      expect(ids).toContain(id)
      for (const [other] of RELATIONS[id]) expect(ids).toContain(other)
    }
  })

  it('ledgerOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(ledgerOf(bad)).toEqual([])
      expect(ledgerScore(bad)).toBe(0)
      expect(ledgerLine(bad)).toBe('')
      expect(isInLedger(bad, ids[0])).toBe(false)
    }
    const list = ledgerOf(ids[0])
    list.push(['污染', 1])
    expect(ledgerOf(ids[0])).not.toContainEqual(['污染', 1])
  })

  it('ledgerScore 是各条传闻权重之和', () => {
    for (const id of ids) {
      let sum = 0
      for (const [, weight] of ledgerOf(id)) sum += weight
      expect(ledgerScore(id)).toBe(sum)
    }
  })

  it('ledgerIds 列有账目的 NPC', () => {
    for (const id of ledgerIds()) expect(ledgerOf(id).length).toBeGreaterThan(0)
  })

  it('isInLedger / ledgerLine 守门', () => {
    const id = ledgerIds()[0]
    const other = ledgerOf(id)[0][0]
    expect(isInLedger(id, other)).toBe(true)
    expect(isInLedger(id, 'nope')).toBe(false)
    expect(ledgerLine(id)).toContain(String(ledgerScore(id)))
  })
})
