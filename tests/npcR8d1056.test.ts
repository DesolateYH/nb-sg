import { describe, it, expect } from 'vitest'
import { R8D1056, r8d1056Of, r8d1056Line, r8d1056Level, isR8D1056, r8d1056Ids } from '../shared/social/npcR8d1056'

describe('NPC 仁厚志', () => {
  it('每人都有仁厚志记录', () => {
    for (const key of Object.keys(R8D1056)) {
      const v = r8d1056Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1056Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1056)[0]
    const v = r8d1056Of(key)!
    v.text = '污染'
    expect(r8d1056Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1056Of(bad)).toBeNull()
      expect(r8d1056Line(bad)).toBe('')
      expect(r8d1056Level(bad)).toBe(0)
      expect(isR8D1056(bad)).toBe(false)
    }
  })

  it('r8d1056Ids 与表键一致', () => {
    expect(r8d1056Ids()).toEqual(Object.keys(R8D1056))
  })

  it('r8d1056Level / isR8D1056 一致', () => {
    for (const key of Object.keys(R8D1056)) expect(r8d1056Level(key)).toBe(r8d1056Of(key)!.level)
    const hit = Object.keys(R8D1056).find((k) => r8d1056Level(k) >= 1)!
    expect(isR8D1056(hit)).toBe(true)
    expect(isR8D1056('nope')).toBe(false)
  })

  it('r8d1056Line 含文字', () => {
    const key = Object.keys(R8D1056)[0]
    expect(r8d1056Line(key)).toContain(r8d1056Of(key)!.text)
  })
})
