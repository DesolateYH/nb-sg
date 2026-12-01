import { describe, it, expect } from 'vitest'
import { R8D2259, r8d2259Of, r8d2259Line, r8d2259Level, isR8D2259, r8d2259Ids } from '../shared/social/npcR8d2259'

describe('NPC 纯真态', () => {
  it('每人都有纯真态记录', () => {
    for (const key of Object.keys(R8D2259)) {
      const v = r8d2259Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2259Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2259)[0]
    const v = r8d2259Of(key)!
    v.text = '污染'
    expect(r8d2259Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2259Of(bad)).toBeNull()
      expect(r8d2259Line(bad)).toBe('')
      expect(r8d2259Level(bad)).toBe(0)
      expect(isR8D2259(bad)).toBe(false)
    }
  })

  it('r8d2259Ids 与表键一致', () => {
    expect(r8d2259Ids()).toEqual(Object.keys(R8D2259))
  })

  it('r8d2259Level / isR8D2259 一致', () => {
    for (const key of Object.keys(R8D2259)) expect(r8d2259Level(key)).toBe(r8d2259Of(key)!.level)
    const hit = Object.keys(R8D2259).find((k) => r8d2259Level(k) >= 4)!
    expect(isR8D2259(hit)).toBe(true)
    expect(isR8D2259('nope')).toBe(false)
  })

  it('r8d2259Line 含文字', () => {
    const key = Object.keys(R8D2259)[0]
    expect(r8d2259Line(key)).toContain(r8d2259Of(key)!.text)
  })
})
