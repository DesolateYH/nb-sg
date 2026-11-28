import { describe, it, expect } from 'vitest'
import { R8D0267, r8d0267Of, r8d0267Line, r8d0267Level, isR8D0267, r8d0267Ids } from '../shared/social/npcR8d0267'

describe('NPC 自立性', () => {
  it('每人都有自立性记录', () => {
    for (const key of Object.keys(R8D0267)) {
      const v = r8d0267Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0267Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0267)[0]
    const v = r8d0267Of(key)!
    v.text = '污染'
    expect(r8d0267Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0267Of(bad)).toBeNull()
      expect(r8d0267Line(bad)).toBe('')
      expect(r8d0267Level(bad)).toBe(0)
      expect(isR8D0267(bad)).toBe(false)
    }
  })

  it('r8d0267Ids 与表键一致', () => {
    expect(r8d0267Ids()).toEqual(Object.keys(R8D0267))
  })

  it('r8d0267Level / isR8D0267 一致', () => {
    for (const key of Object.keys(R8D0267)) expect(r8d0267Level(key)).toBe(r8d0267Of(key)!.level)
    const hit = Object.keys(R8D0267).find((k) => r8d0267Level(k) >= 2)!
    expect(isR8D0267(hit)).toBe(true)
    expect(isR8D0267('nope')).toBe(false)
  })

  it('r8d0267Line 含文字', () => {
    const key = Object.keys(R8D0267)[0]
    expect(r8d0267Line(key)).toContain(r8d0267Of(key)!.text)
  })
})
