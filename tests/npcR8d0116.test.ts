import { describe, it, expect } from 'vitest'
import { R8D0116, r8d0116Of, r8d0116Line, r8d0116Level, isR8D0116, r8d0116Ids } from '../shared/social/npcR8d0116'

describe('NPC 倔强感', () => {
  it('每人都有倔强感记录', () => {
    for (const key of Object.keys(R8D0116)) {
      const v = r8d0116Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0116Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0116)[0]
    const v = r8d0116Of(key)!
    v.text = '污染'
    expect(r8d0116Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0116Of(bad)).toBeNull()
      expect(r8d0116Line(bad)).toBe('')
      expect(r8d0116Level(bad)).toBe(0)
      expect(isR8D0116(bad)).toBe(false)
    }
  })

  it('r8d0116Ids 与表键一致', () => {
    expect(r8d0116Ids()).toEqual(Object.keys(R8D0116))
  })

  it('r8d0116Level / isR8D0116 一致', () => {
    for (const key of Object.keys(R8D0116)) expect(r8d0116Level(key)).toBe(r8d0116Of(key)!.level)
    const hit = Object.keys(R8D0116).find((k) => r8d0116Level(k) >= 1)!
    expect(isR8D0116(hit)).toBe(true)
    expect(isR8D0116('nope')).toBe(false)
  })

  it('r8d0116Line 含文字', () => {
    const key = Object.keys(R8D0116)[0]
    expect(r8d0116Line(key)).toContain(r8d0116Of(key)!.text)
  })
})
