import { describe, it, expect } from 'vitest'
import { R8D1267, r8d1267Of, r8d1267Line, r8d1267Level, isR8D1267, r8d1267Ids } from '../shared/social/npcR8d1267'

describe('NPC 自立意', () => {
  it('每人都有自立意记录', () => {
    for (const key of Object.keys(R8D1267)) {
      const v = r8d1267Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1267Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1267)[0]
    const v = r8d1267Of(key)!
    v.text = '污染'
    expect(r8d1267Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1267Of(bad)).toBeNull()
      expect(r8d1267Line(bad)).toBe('')
      expect(r8d1267Level(bad)).toBe(0)
      expect(isR8D1267(bad)).toBe(false)
    }
  })

  it('r8d1267Ids 与表键一致', () => {
    expect(r8d1267Ids()).toEqual(Object.keys(R8D1267))
  })

  it('r8d1267Level / isR8D1267 一致', () => {
    for (const key of Object.keys(R8D1267)) expect(r8d1267Level(key)).toBe(r8d1267Of(key)!.level)
    const hit = Object.keys(R8D1267).find((k) => r8d1267Level(k) >= 2)!
    expect(isR8D1267(hit)).toBe(true)
    expect(isR8D1267('nope')).toBe(false)
  })

  it('r8d1267Line 含文字', () => {
    const key = Object.keys(R8D1267)[0]
    expect(r8d1267Line(key)).toContain(r8d1267Of(key)!.text)
  })
})
