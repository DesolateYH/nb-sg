import { describe, it, expect } from 'vitest'
import { R8D1835, r8d1835Of, r8d1835Line, r8d1835Level, isR8D1835, r8d1835Ids } from '../shared/social/npcR8d1835'

describe('NPC 豁达格', () => {
  it('每人都有豁达格记录', () => {
    for (const key of Object.keys(R8D1835)) {
      const v = r8d1835Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1835Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1835)[0]
    const v = r8d1835Of(key)!
    v.text = '污染'
    expect(r8d1835Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1835Of(bad)).toBeNull()
      expect(r8d1835Line(bad)).toBe('')
      expect(r8d1835Level(bad)).toBe(0)
      expect(isR8D1835(bad)).toBe(false)
    }
  })

  it('r8d1835Ids 与表键一致', () => {
    expect(r8d1835Ids()).toEqual(Object.keys(R8D1835))
  })

  it('r8d1835Level / isR8D1835 一致', () => {
    for (const key of Object.keys(R8D1835)) expect(r8d1835Level(key)).toBe(r8d1835Of(key)!.level)
    const hit = Object.keys(R8D1835).find((k) => r8d1835Level(k) >= 5)!
    expect(isR8D1835(hit)).toBe(true)
    expect(isR8D1835('nope')).toBe(false)
  })

  it('r8d1835Line 含文字', () => {
    const key = Object.keys(R8D1835)[0]
    expect(r8d1835Line(key)).toContain(r8d1835Of(key)!.text)
  })
})
