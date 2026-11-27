import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { DRINKS, drinkOf, drinkLine, drinkStrength, isHeavyDrinker, drinkIds } from '../shared/social/npcDrink'

describe('NPC 酒水偏好', () => {
  it('每人都有酒水偏好', () => {
    for (const p of NPC_PROFILES) {
      const d = drinkOf(p.id)!
      expect(d.text.length).toBeGreaterThan(0)
      expect(d.strength).toBeGreaterThanOrEqual(0)
    }
  })

  it('drinkOf 返回副本，未知给 null', () => {
    const d = drinkOf('huolang')!
    d.text = '污染'
    expect(drinkOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(drinkOf(bad)).toBeNull()
      expect(drinkLine(bad)).toBe('')
      expect(drinkStrength(bad)).toBe(0)
      expect(isHeavyDrinker(bad)).toBe(false)
    }
  })

  it('drinkIds 覆盖全部', () => {
    expect(drinkIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('drinkStrength / isHeavyDrinker 一致', () => {
    for (const p of NPC_PROFILES) expect(drinkStrength(p.id)).toBe(drinkOf(p.id)!.strength)
    const heavy = NPC_PROFILES.find((p) => drinkStrength(p.id) >= 6)!
    expect(isHeavyDrinker(heavy.id)).toBe(true)
    expect(isHeavyDrinker('nope')).toBe(false)
  })

  it('drinkLine 含酒水文字', () => {
    expect(drinkLine('huolang')).toContain(drinkOf('huolang')!.text)
  })
})
