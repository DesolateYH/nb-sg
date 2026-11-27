import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { VALUES, valueOf, valueLine, isPrized, valuedItems } from '../shared/social/npcGiftValue'

describe('赠礼价值', () => {
  it('每人都有礼物价值表', () => {
    for (const p of NPC_PROFILES) {
      const table = VALUES[p.id]
      expect(Object.keys(table).length).toBeGreaterThan(0)
      for (const v of Object.values(table)) expect(v).toBeGreaterThan(0)
    }
  })

  it('valueOf 双向守门', () => {
    const item = valuedItems('huolang')[0]
    expect(valueOf('huolang', item)).toBe(VALUES.huolang[item])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(valueOf(bad, item)).toBe(0)
      expect(valueOf('huolang', bad)).toBe(0)
      expect(valueLine(bad, item)).toBe('')
      expect(isPrized(bad, item)).toBe(false)
    }
    expect(valueOf('huolang', 'nope')).toBe(0)
  })

  it('valuedItems 按价值降序', () => {
    const items = valuedItems('huolang')
    for (let i = 1; i < items.length; i++) {
      expect(VALUES.huolang[items[i]]).toBeLessThanOrEqual(VALUES.huolang[items[i - 1]])
    }
  })

  it('isPrized 只认高价值礼物', () => {
    const top = valuedItems('huolang')[0]
    expect(isPrized('huolang', top)).toBe(true)
    expect(isPrized('huolang', 'nope')).toBe(false)
  })

  it('valueLine 含礼物与价值', () => {
    const item = valuedItems('huolang')[0]
    expect(valueLine('huolang', item)).toContain(String(VALUES.huolang[item]))
  })
})
