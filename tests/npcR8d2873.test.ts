import { describe, it, expect } from 'vitest'
import { R8D2873, r8d2873Of, r8d2873Line, r8d2873Level, isR8D2873, r8d2873Ids } from '../shared/social/npcR8d2873'

describe('NPC 豪迈肃', () => {
  it('每人都有豪迈肃记录', () => {
    for (const key of Object.keys(R8D2873)) {
      const v = r8d2873Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2873Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2873)[0]
    const v = r8d2873Of(key)!
    v.text = '污染'
    expect(r8d2873Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2873Of(bad)).toBeNull()
      expect(r8d2873Line(bad)).toBe('')
      expect(r8d2873Level(bad)).toBe(0)
      expect(isR8D2873(bad)).toBe(false)
    }
  })

  it('r8d2873Ids 与表键一致', () => {
    expect(r8d2873Ids()).toEqual(Object.keys(R8D2873))
  })

  it('r8d2873Level / isR8D2873 一致', () => {
    for (const key of Object.keys(R8D2873)) expect(r8d2873Level(key)).toBe(r8d2873Of(key)!.level)
    const hit = Object.keys(R8D2873).find((k) => r8d2873Level(k) >= 3)!
    expect(isR8D2873(hit)).toBe(true)
    expect(isR8D2873('nope')).toBe(false)
  })

  it('r8d2873Line 含文字', () => {
    const key = Object.keys(R8D2873)[0]
    expect(r8d2873Line(key)).toContain(r8d2873Of(key)!.text)
  })
})
