import { describe, it, expect } from 'vitest'
import { R8D2852, r8d2852Of, r8d2852Line, r8d2852Level, isR8D2852, r8d2852Ids } from '../shared/social/npcR8d2852'

describe('NPC 耿直肃', () => {
  it('每人都有耿直肃记录', () => {
    for (const key of Object.keys(R8D2852)) {
      const v = r8d2852Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2852Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2852)[0]
    const v = r8d2852Of(key)!
    v.text = '污染'
    expect(r8d2852Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2852Of(bad)).toBeNull()
      expect(r8d2852Line(bad)).toBe('')
      expect(r8d2852Level(bad)).toBe(0)
      expect(isR8D2852(bad)).toBe(false)
    }
  })

  it('r8d2852Ids 与表键一致', () => {
    expect(r8d2852Ids()).toEqual(Object.keys(R8D2852))
  })

  it('r8d2852Level / isR8D2852 一致', () => {
    for (const key of Object.keys(R8D2852)) expect(r8d2852Level(key)).toBe(r8d2852Of(key)!.level)
    const hit = Object.keys(R8D2852).find((k) => r8d2852Level(k) >= 2)!
    expect(isR8D2852(hit)).toBe(true)
    expect(isR8D2852('nope')).toBe(false)
  })

  it('r8d2852Line 含文字', () => {
    const key = Object.keys(R8D2852)[0]
    expect(r8d2852Line(key)).toContain(r8d2852Of(key)!.text)
  })
})
