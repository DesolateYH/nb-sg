import { describe, it, expect } from 'vitest'
import { R8D0835, r8d0835Of, r8d0835Line, r8d0835Level, isR8D0835, r8d0835Ids } from '../shared/social/npcR8d0835'

describe('NPC 豁达胆', () => {
  it('每人都有豁达胆记录', () => {
    for (const key of Object.keys(R8D0835)) {
      const v = r8d0835Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0835Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0835)[0]
    const v = r8d0835Of(key)!
    v.text = '污染'
    expect(r8d0835Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0835Of(bad)).toBeNull()
      expect(r8d0835Line(bad)).toBe('')
      expect(r8d0835Level(bad)).toBe(0)
      expect(isR8D0835(bad)).toBe(false)
    }
  })

  it('r8d0835Ids 与表键一致', () => {
    expect(r8d0835Ids()).toEqual(Object.keys(R8D0835))
  })

  it('r8d0835Level / isR8D0835 一致', () => {
    for (const key of Object.keys(R8D0835)) expect(r8d0835Level(key)).toBe(r8d0835Of(key)!.level)
    const hit = Object.keys(R8D0835).find((k) => r8d0835Level(k) >= 5)!
    expect(isR8D0835(hit)).toBe(true)
    expect(isR8D0835('nope')).toBe(false)
  })

  it('r8d0835Line 含文字', () => {
    const key = Object.keys(R8D0835)[0]
    expect(r8d0835Line(key)).toContain(r8d0835Of(key)!.text)
  })
})
