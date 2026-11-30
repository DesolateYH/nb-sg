import { describe, it, expect } from 'vitest'
import { R8D1210, r8d1210Of, r8d1210Line, r8d1210Level, isR8D1210, r8d1210Ids } from '../shared/social/npcR8d1210'

describe('NPC 冷静意', () => {
  it('每人都有冷静意记录', () => {
    for (const key of Object.keys(R8D1210)) {
      const v = r8d1210Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1210Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1210)[0]
    const v = r8d1210Of(key)!
    v.text = '污染'
    expect(r8d1210Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1210Of(bad)).toBeNull()
      expect(r8d1210Line(bad)).toBe('')
      expect(r8d1210Level(bad)).toBe(0)
      expect(isR8D1210(bad)).toBe(false)
    }
  })

  it('r8d1210Ids 与表键一致', () => {
    expect(r8d1210Ids()).toEqual(Object.keys(R8D1210))
  })

  it('r8d1210Level / isR8D1210 一致', () => {
    for (const key of Object.keys(R8D1210)) expect(r8d1210Level(key)).toBe(r8d1210Of(key)!.level)
    const hit = Object.keys(R8D1210).find((k) => r8d1210Level(k) >= 5)!
    expect(isR8D1210(hit)).toBe(true)
    expect(isR8D1210('nope')).toBe(false)
  })

  it('r8d1210Line 含文字', () => {
    const key = Object.keys(R8D1210)[0]
    expect(r8d1210Line(key)).toContain(r8d1210Of(key)!.text)
  })
})
