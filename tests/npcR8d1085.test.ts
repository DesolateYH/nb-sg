import { describe, it, expect } from 'vitest'
import { R8D1085, r8d1085Of, r8d1085Line, r8d1085Level, isR8D1085, r8d1085Ids } from '../shared/social/npcR8d1085'

describe('NPC 节俭志', () => {
  it('每人都有节俭志记录', () => {
    for (const key of Object.keys(R8D1085)) {
      const v = r8d1085Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1085Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1085)[0]
    const v = r8d1085Of(key)!
    v.text = '污染'
    expect(r8d1085Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1085Of(bad)).toBeNull()
      expect(r8d1085Line(bad)).toBe('')
      expect(r8d1085Level(bad)).toBe(0)
      expect(isR8D1085(bad)).toBe(false)
    }
  })

  it('r8d1085Ids 与表键一致', () => {
    expect(r8d1085Ids()).toEqual(Object.keys(R8D1085))
  })

  it('r8d1085Level / isR8D1085 一致', () => {
    for (const key of Object.keys(R8D1085)) expect(r8d1085Level(key)).toBe(r8d1085Of(key)!.level)
    const hit = Object.keys(R8D1085).find((k) => r8d1085Level(k) >= 5)!
    expect(isR8D1085(hit)).toBe(true)
    expect(isR8D1085('nope')).toBe(false)
  })

  it('r8d1085Line 含文字', () => {
    const key = Object.keys(R8D1085)[0]
    expect(r8d1085Line(key)).toContain(r8d1085Of(key)!.text)
  })
})
