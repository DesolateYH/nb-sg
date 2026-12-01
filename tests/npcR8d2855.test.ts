import { describe, it, expect } from 'vitest'
import { R8D2855, r8d2855Of, r8d2855Line, r8d2855Level, isR8D2855, r8d2855Ids } from '../shared/social/npcR8d2855'

describe('NPC 侠义肃', () => {
  it('每人都有侠义肃记录', () => {
    for (const key of Object.keys(R8D2855)) {
      const v = r8d2855Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2855Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2855)[0]
    const v = r8d2855Of(key)!
    v.text = '污染'
    expect(r8d2855Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2855Of(bad)).toBeNull()
      expect(r8d2855Line(bad)).toBe('')
      expect(r8d2855Level(bad)).toBe(0)
      expect(isR8D2855(bad)).toBe(false)
    }
  })

  it('r8d2855Ids 与表键一致', () => {
    expect(r8d2855Ids()).toEqual(Object.keys(R8D2855))
  })

  it('r8d2855Level / isR8D2855 一致', () => {
    for (const key of Object.keys(R8D2855)) expect(r8d2855Level(key)).toBe(r8d2855Of(key)!.level)
    const hit = Object.keys(R8D2855).find((k) => r8d2855Level(k) >= 5)!
    expect(isR8D2855(hit)).toBe(true)
    expect(isR8D2855('nope')).toBe(false)
  })

  it('r8d2855Line 含文字', () => {
    const key = Object.keys(R8D2855)[0]
    expect(r8d2855Line(key)).toContain(r8d2855Of(key)!.text)
  })
})
