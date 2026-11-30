import { describe, it, expect } from 'vitest'
import { R8D1833, r8d1833Of, r8d1833Line, r8d1833Level, isR8D1833, r8d1833Ids } from '../shared/social/npcR8d1833'

describe('NPC 开朗格', () => {
  it('每人都有开朗格记录', () => {
    for (const key of Object.keys(R8D1833)) {
      const v = r8d1833Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1833Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1833)[0]
    const v = r8d1833Of(key)!
    v.text = '污染'
    expect(r8d1833Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1833Of(bad)).toBeNull()
      expect(r8d1833Line(bad)).toBe('')
      expect(r8d1833Level(bad)).toBe(0)
      expect(isR8D1833(bad)).toBe(false)
    }
  })

  it('r8d1833Ids 与表键一致', () => {
    expect(r8d1833Ids()).toEqual(Object.keys(R8D1833))
  })

  it('r8d1833Level / isR8D1833 一致', () => {
    for (const key of Object.keys(R8D1833)) expect(r8d1833Level(key)).toBe(r8d1833Of(key)!.level)
    const hit = Object.keys(R8D1833).find((k) => r8d1833Level(k) >= 3)!
    expect(isR8D1833(hit)).toBe(true)
    expect(isR8D1833('nope')).toBe(false)
  })

  it('r8d1833Line 含文字', () => {
    const key = Object.keys(R8D1833)[0]
    expect(r8d1833Line(key)).toContain(r8d1833Of(key)!.text)
  })
})
