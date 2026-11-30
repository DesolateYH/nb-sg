import { describe, it, expect } from 'vitest'
import { R8D1855, r8d1855Of, r8d1855Line, r8d1855Level, isR8D1855, r8d1855Ids } from '../shared/social/npcR8d1855'

describe('NPC 侠义格', () => {
  it('每人都有侠义格记录', () => {
    for (const key of Object.keys(R8D1855)) {
      const v = r8d1855Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1855Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1855)[0]
    const v = r8d1855Of(key)!
    v.text = '污染'
    expect(r8d1855Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1855Of(bad)).toBeNull()
      expect(r8d1855Line(bad)).toBe('')
      expect(r8d1855Level(bad)).toBe(0)
      expect(isR8D1855(bad)).toBe(false)
    }
  })

  it('r8d1855Ids 与表键一致', () => {
    expect(r8d1855Ids()).toEqual(Object.keys(R8D1855))
  })

  it('r8d1855Level / isR8D1855 一致', () => {
    for (const key of Object.keys(R8D1855)) expect(r8d1855Level(key)).toBe(r8d1855Of(key)!.level)
    const hit = Object.keys(R8D1855).find((k) => r8d1855Level(k) >= 5)!
    expect(isR8D1855(hit)).toBe(true)
    expect(isR8D1855('nope')).toBe(false)
  })

  it('r8d1855Line 含文字', () => {
    const key = Object.keys(R8D1855)[0]
    expect(r8d1855Line(key)).toContain(r8d1855Of(key)!.text)
  })
})
