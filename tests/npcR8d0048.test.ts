import { describe, it, expect } from 'vitest'
import { R8D0048, r8d0048Of, r8d0048Line, r8d0048Level, isR8D0048, r8d0048Ids } from '../shared/social/npcR8d0048'

describe('NPC 老练度', () => {
  it('每人都有老练度记录', () => {
    for (const key of Object.keys(R8D0048)) {
      const v = r8d0048Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0048Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0048)[0]
    const v = r8d0048Of(key)!
    v.text = '污染'
    expect(r8d0048Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0048Of(bad)).toBeNull()
      expect(r8d0048Line(bad)).toBe('')
      expect(r8d0048Level(bad)).toBe(0)
      expect(isR8D0048(bad)).toBe(false)
    }
  })

  it('r8d0048Ids 与表键一致', () => {
    expect(r8d0048Ids()).toEqual(Object.keys(R8D0048))
  })

  it('r8d0048Level / isR8D0048 一致', () => {
    for (const key of Object.keys(R8D0048)) expect(r8d0048Level(key)).toBe(r8d0048Of(key)!.level)
    const hit = Object.keys(R8D0048).find((k) => r8d0048Level(k) >= 3)!
    expect(isR8D0048(hit)).toBe(true)
    expect(isR8D0048('nope')).toBe(false)
  })

  it('r8d0048Line 含文字', () => {
    const key = Object.keys(R8D0048)[0]
    expect(r8d0048Line(key)).toContain(r8d0048Of(key)!.text)
  })
})
