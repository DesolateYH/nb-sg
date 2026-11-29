import { describe, it, expect } from 'vitest'
import { R8D0860, r8d0860Of, r8d0860Line, r8d0860Level, isR8D0860, r8d0860Ids } from '../shared/social/npcR8d0860'

describe('NPC 朴实胆', () => {
  it('每人都有朴实胆记录', () => {
    for (const key of Object.keys(R8D0860)) {
      const v = r8d0860Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0860Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0860)[0]
    const v = r8d0860Of(key)!
    v.text = '污染'
    expect(r8d0860Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0860Of(bad)).toBeNull()
      expect(r8d0860Line(bad)).toBe('')
      expect(r8d0860Level(bad)).toBe(0)
      expect(isR8D0860(bad)).toBe(false)
    }
  })

  it('r8d0860Ids 与表键一致', () => {
    expect(r8d0860Ids()).toEqual(Object.keys(R8D0860))
  })

  it('r8d0860Level / isR8D0860 一致', () => {
    for (const key of Object.keys(R8D0860)) expect(r8d0860Level(key)).toBe(r8d0860Of(key)!.level)
    const hit = Object.keys(R8D0860).find((k) => r8d0860Level(k) >= 5)!
    expect(isR8D0860(hit)).toBe(true)
    expect(isR8D0860('nope')).toBe(false)
  })

  it('r8d0860Line 含文字', () => {
    const key = Object.keys(R8D0860)[0]
    expect(r8d0860Line(key)).toContain(r8d0860Of(key)!.text)
  })
})
