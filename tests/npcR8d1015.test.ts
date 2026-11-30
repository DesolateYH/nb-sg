import { describe, it, expect } from 'vitest'
import { R8D1015, r8d1015Of, r8d1015Line, r8d1015Level, isR8D1015, r8d1015Ids } from '../shared/social/npcR8d1015'

describe('NPC 刚强志', () => {
  it('每人都有刚强志记录', () => {
    for (const key of Object.keys(R8D1015)) {
      const v = r8d1015Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1015Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1015)[0]
    const v = r8d1015Of(key)!
    v.text = '污染'
    expect(r8d1015Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1015Of(bad)).toBeNull()
      expect(r8d1015Line(bad)).toBe('')
      expect(r8d1015Level(bad)).toBe(0)
      expect(isR8D1015(bad)).toBe(false)
    }
  })

  it('r8d1015Ids 与表键一致', () => {
    expect(r8d1015Ids()).toEqual(Object.keys(R8D1015))
  })

  it('r8d1015Level / isR8D1015 一致', () => {
    for (const key of Object.keys(R8D1015)) expect(r8d1015Level(key)).toBe(r8d1015Of(key)!.level)
    const hit = Object.keys(R8D1015).find((k) => r8d1015Level(k) >= 5)!
    expect(isR8D1015(hit)).toBe(true)
    expect(isR8D1015('nope')).toBe(false)
  })

  it('r8d1015Line 含文字', () => {
    const key = Object.keys(R8D1015)[0]
    expect(r8d1015Line(key)).toContain(r8d1015Of(key)!.text)
  })
})
