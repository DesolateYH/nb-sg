import { describe, it, expect } from 'vitest'
import { PASSIONATES, passionateOf, passionateLine, passionateLevel, isPassionate, passionateIds } from '../shared/social/npcPassionate'

describe('NPC 热烈', () => {
  it('每人都有热烈记录', () => {
    for (const key of Object.keys(PASSIONATES)) {
      const v = passionateOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('passionateOf 返回副本，未知给 null', () => {
    const key = Object.keys(PASSIONATES)[0]
    const v = passionateOf(key)!
    v.text = '污染'
    expect(passionateOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(passionateOf(bad)).toBeNull()
      expect(passionateLine(bad)).toBe('')
      expect(passionateLevel(bad)).toBe(0)
      expect(isPassionate(bad)).toBe(false)
    }
  })

  it('passionateIds 与表键一致', () => {
    expect(passionateIds()).toEqual(Object.keys(PASSIONATES))
  })

  it('passionateLevel / isPassionate 一致', () => {
    for (const key of Object.keys(PASSIONATES)) expect(passionateLevel(key)).toBe(passionateOf(key)!.level)
    const hit = Object.keys(PASSIONATES).find((k) => passionateLevel(k) >= 6)!
    expect(isPassionate(hit)).toBe(true)
    expect(isPassionate('nope')).toBe(false)
  })

  it('passionateLine 含文字', () => {
    const key = Object.keys(PASSIONATES)[0]
    expect(passionateLine(key)).toContain(passionateOf(key)!.text)
  })
})
