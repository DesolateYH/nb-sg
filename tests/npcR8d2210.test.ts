import { describe, it, expect } from 'vitest'
import { R8D2210, r8d2210Of, r8d2210Line, r8d2210Level, isR8D2210, r8d2210Ids } from '../shared/social/npcR8d2210'

describe('NPC 冷静态', () => {
  it('每人都有冷静态记录', () => {
    for (const key of Object.keys(R8D2210)) {
      const v = r8d2210Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2210Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2210)[0]
    const v = r8d2210Of(key)!
    v.text = '污染'
    expect(r8d2210Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2210Of(bad)).toBeNull()
      expect(r8d2210Line(bad)).toBe('')
      expect(r8d2210Level(bad)).toBe(0)
      expect(isR8D2210(bad)).toBe(false)
    }
  })

  it('r8d2210Ids 与表键一致', () => {
    expect(r8d2210Ids()).toEqual(Object.keys(R8D2210))
  })

  it('r8d2210Level / isR8D2210 一致', () => {
    for (const key of Object.keys(R8D2210)) expect(r8d2210Level(key)).toBe(r8d2210Of(key)!.level)
    const hit = Object.keys(R8D2210).find((k) => r8d2210Level(k) >= 5)!
    expect(isR8D2210(hit)).toBe(true)
    expect(isR8D2210('nope')).toBe(false)
  })

  it('r8d2210Line 含文字', () => {
    const key = Object.keys(R8D2210)[0]
    expect(r8d2210Line(key)).toContain(r8d2210Of(key)!.text)
  })
})
