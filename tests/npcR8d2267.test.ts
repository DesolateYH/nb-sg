import { describe, it, expect } from 'vitest'
import { R8D2267, r8d2267Of, r8d2267Line, r8d2267Level, isR8D2267, r8d2267Ids } from '../shared/social/npcR8d2267'

describe('NPC 自立态', () => {
  it('每人都有自立态记录', () => {
    for (const key of Object.keys(R8D2267)) {
      const v = r8d2267Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2267Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2267)[0]
    const v = r8d2267Of(key)!
    v.text = '污染'
    expect(r8d2267Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2267Of(bad)).toBeNull()
      expect(r8d2267Line(bad)).toBe('')
      expect(r8d2267Level(bad)).toBe(0)
      expect(isR8D2267(bad)).toBe(false)
    }
  })

  it('r8d2267Ids 与表键一致', () => {
    expect(r8d2267Ids()).toEqual(Object.keys(R8D2267))
  })

  it('r8d2267Level / isR8D2267 一致', () => {
    for (const key of Object.keys(R8D2267)) expect(r8d2267Level(key)).toBe(r8d2267Of(key)!.level)
    const hit = Object.keys(R8D2267).find((k) => r8d2267Level(k) >= 2)!
    expect(isR8D2267(hit)).toBe(true)
    expect(isR8D2267('nope')).toBe(false)
  })

  it('r8d2267Line 含文字', () => {
    const key = Object.keys(R8D2267)[0]
    expect(r8d2267Line(key)).toContain(r8d2267Of(key)!.text)
  })
})
