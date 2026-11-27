import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { AGE_TITLES, titleOfAge, titleFor, titleLine, isElderTitle, tierCount } from '../shared/social/npcAgeTitle'

describe('NPC 年龄称谓', () => {
  it('年龄档门槛递增', () => {
    expect(AGE_TITLES.length).toBeGreaterThan(0)
    for (let i = 1; i < AGE_TITLES.length; i++) {
      expect(AGE_TITLES[i].minAge).toBeGreaterThan(AGE_TITLES[i - 1].minAge)
    }
  })

  it('titleOfAge 按年龄落档，坏值退首档', () => {
    expect(titleOfAge(0)).toBe(AGE_TITLES[0].id)
    expect(titleOfAge(1000)).toBe(AGE_TITLES[AGE_TITLES.length - 1].id)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(titleOfAge(bad)).toBe(AGE_TITLES[0].id)
    }
  })

  it('titleFor 比较 NPC 与玩家年龄', () => {
    const elder = NPC_PROFILES.reduce((a, b) => (a.age > b.age ? a : b))
    expect(titleFor(elder.id, 10)).toBe(titleOfAge(elder.age))
    expect(titleFor(elder.id, 1000)).not.toBe(titleFor(elder.id, 10))
    expect(titleFor('nope', 10)).toBe('')
  })

  it('isElderTitle 只认长辈档', () => {
    expect(isElderTitle(1000)).toBe(true)
    expect(isElderTitle(0)).toBe(false)
    expect(isElderTitle(NaN)).toBe(false)
  })

  it('tierCount / titleLine 守门', () => {
    expect(tierCount()).toBe(AGE_TITLES.length)
    expect(titleLine('huolang').length).toBeGreaterThan(0)
    expect(titleLine('nope')).toBe('')
  })
})
