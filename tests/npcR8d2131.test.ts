import { describe, it, expect } from 'vitest'
import { R8D2131, r8d2131Of, r8d2131Line, r8d2131Level, isR8D2131, r8d2131Ids } from '../shared/social/npcR8d2131'

describe('NPC 热忱姿', () => {
  it('每人都有热忱姿记录', () => {
    for (const key of Object.keys(R8D2131)) {
      const v = r8d2131Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2131Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2131)[0]
    const v = r8d2131Of(key)!
    v.text = '污染'
    expect(r8d2131Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2131Of(bad)).toBeNull()
      expect(r8d2131Line(bad)).toBe('')
      expect(r8d2131Level(bad)).toBe(0)
      expect(isR8D2131(bad)).toBe(false)
    }
  })

  it('r8d2131Ids 与表键一致', () => {
    expect(r8d2131Ids()).toEqual(Object.keys(R8D2131))
  })

  it('r8d2131Level / isR8D2131 一致', () => {
    for (const key of Object.keys(R8D2131)) expect(r8d2131Level(key)).toBe(r8d2131Of(key)!.level)
    const hit = Object.keys(R8D2131).find((k) => r8d2131Level(k) >= 1)!
    expect(isR8D2131(hit)).toBe(true)
    expect(isR8D2131('nope')).toBe(false)
  })

  it('r8d2131Line 含文字', () => {
    const key = Object.keys(R8D2131)[0]
    expect(r8d2131Line(key)).toContain(r8d2131Of(key)!.text)
  })
})
