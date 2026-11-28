import { describe, it, expect } from 'vitest'
import { DULLS, dullOf, dullLine, dullLevel, isDull, dullIds } from '../shared/social/npcDull'

describe('NPC 木讷', () => {
  it('每人都有木讷记录', () => {
    for (const key of Object.keys(DULLS)) {
      const v = dullOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('dullOf 返回副本，未知给 null', () => {
    const key = Object.keys(DULLS)[0]
    const v = dullOf(key)!
    v.text = '污染'
    expect(dullOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dullOf(bad)).toBeNull()
      expect(dullLine(bad)).toBe('')
      expect(dullLevel(bad)).toBe(0)
      expect(isDull(bad)).toBe(false)
    }
  })

  it('dullIds 与表键一致', () => {
    expect(dullIds()).toEqual(Object.keys(DULLS))
  })

  it('dullLevel / isDull 一致', () => {
    for (const key of Object.keys(DULLS)) expect(dullLevel(key)).toBe(dullOf(key)!.level)
    const hit = Object.keys(DULLS).find((k) => dullLevel(k) >= 6)!
    expect(isDull(hit)).toBe(true)
    expect(isDull('nope')).toBe(false)
  })

  it('dullLine 含文字', () => {
    const key = Object.keys(DULLS)[0]
    expect(dullLine(key)).toContain(dullOf(key)!.text)
  })
})
