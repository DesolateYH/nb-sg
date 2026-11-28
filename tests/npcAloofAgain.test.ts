import { describe, it, expect } from 'vitest'
import { ALOOFAGAINS, aloofAgainOf, aloofAgainLine, aloofAgainLevel, isAloofAgain, aloofAgainIds } from '../shared/social/npcAloofAgain'

describe('NPC 拒人千里', () => {
  it('每人都有拒人千里记录', () => {
    for (const key of Object.keys(ALOOFAGAINS)) {
      const v = aloofAgainOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('aloofAgainOf 返回副本，未知给 null', () => {
    const key = Object.keys(ALOOFAGAINS)[0]
    const v = aloofAgainOf(key)!
    v.text = '污染'
    expect(aloofAgainOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(aloofAgainOf(bad)).toBeNull()
      expect(aloofAgainLine(bad)).toBe('')
      expect(aloofAgainLevel(bad)).toBe(0)
      expect(isAloofAgain(bad)).toBe(false)
    }
  })

  it('aloofAgainIds 与表键一致', () => {
    expect(aloofAgainIds()).toEqual(Object.keys(ALOOFAGAINS))
  })

  it('aloofAgainLevel / isAloofAgain 一致', () => {
    for (const key of Object.keys(ALOOFAGAINS)) expect(aloofAgainLevel(key)).toBe(aloofAgainOf(key)!.level)
    const hit = Object.keys(ALOOFAGAINS).find((k) => aloofAgainLevel(k) >= 6)!
    expect(isAloofAgain(hit)).toBe(true)
    expect(isAloofAgain('nope')).toBe(false)
  })

  it('aloofAgainLine 含文字', () => {
    const key = Object.keys(ALOOFAGAINS)[0]
    expect(aloofAgainLine(key)).toContain(aloofAgainOf(key)!.text)
  })
})
