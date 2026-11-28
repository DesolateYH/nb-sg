import { describe, it, expect } from 'vitest'
import { R8D0412, r8d0412Of, r8d0412Line, r8d0412Level, isR8D0412, r8d0412Ids } from '../shared/social/npcR8d0412'

describe('NPC 镇定气', () => {
  it('每人都有镇定气记录', () => {
    for (const key of Object.keys(R8D0412)) {
      const v = r8d0412Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0412Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0412)[0]
    const v = r8d0412Of(key)!
    v.text = '污染'
    expect(r8d0412Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0412Of(bad)).toBeNull()
      expect(r8d0412Line(bad)).toBe('')
      expect(r8d0412Level(bad)).toBe(0)
      expect(isR8D0412(bad)).toBe(false)
    }
  })

  it('r8d0412Ids 与表键一致', () => {
    expect(r8d0412Ids()).toEqual(Object.keys(R8D0412))
  })

  it('r8d0412Level / isR8D0412 一致', () => {
    for (const key of Object.keys(R8D0412)) expect(r8d0412Level(key)).toBe(r8d0412Of(key)!.level)
    const hit = Object.keys(R8D0412).find((k) => r8d0412Level(k) >= 2)!
    expect(isR8D0412(hit)).toBe(true)
    expect(isR8D0412('nope')).toBe(false)
  })

  it('r8d0412Line 含文字', () => {
    const key = Object.keys(R8D0412)[0]
    expect(r8d0412Line(key)).toContain(r8d0412Of(key)!.text)
  })
})
