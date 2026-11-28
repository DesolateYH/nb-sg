import { describe, it, expect } from 'vitest'
import { DAUNTLESSES, dauntlessOf, dauntlessLine, dauntlessLevel, isDauntless, dauntlessIds } from '../shared/social/npcDauntless'

describe('NPC 无畏', () => {
  it('每人都有无畏记录', () => {
    for (const key of Object.keys(DAUNTLESSES)) {
      const v = dauntlessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('dauntlessOf 返回副本，未知给 null', () => {
    const key = Object.keys(DAUNTLESSES)[0]
    const v = dauntlessOf(key)!
    v.text = '污染'
    expect(dauntlessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dauntlessOf(bad)).toBeNull()
      expect(dauntlessLine(bad)).toBe('')
      expect(dauntlessLevel(bad)).toBe(0)
      expect(isDauntless(bad)).toBe(false)
    }
  })

  it('dauntlessIds 与表键一致', () => {
    expect(dauntlessIds()).toEqual(Object.keys(DAUNTLESSES))
  })

  it('dauntlessLevel / isDauntless 一致', () => {
    for (const key of Object.keys(DAUNTLESSES)) expect(dauntlessLevel(key)).toBe(dauntlessOf(key)!.level)
    const hit = Object.keys(DAUNTLESSES).find((k) => dauntlessLevel(k) >= 7)!
    expect(isDauntless(hit)).toBe(true)
    expect(isDauntless('nope')).toBe(false)
  })

  it('dauntlessLine 含文字', () => {
    const key = Object.keys(DAUNTLESSES)[0]
    expect(dauntlessLine(key)).toContain(dauntlessOf(key)!.text)
  })
})
