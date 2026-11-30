import { describe, it, expect } from 'vitest'
import { R8D1039, r8d1039Of, r8d1039Line, r8d1039Level, isR8D1039, r8d1039Ids } from '../shared/social/npcR8d1039'

describe('NPC 温和志', () => {
  it('每人都有温和志记录', () => {
    for (const key of Object.keys(R8D1039)) {
      const v = r8d1039Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1039Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1039)[0]
    const v = r8d1039Of(key)!
    v.text = '污染'
    expect(r8d1039Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1039Of(bad)).toBeNull()
      expect(r8d1039Line(bad)).toBe('')
      expect(r8d1039Level(bad)).toBe(0)
      expect(isR8D1039(bad)).toBe(false)
    }
  })

  it('r8d1039Ids 与表键一致', () => {
    expect(r8d1039Ids()).toEqual(Object.keys(R8D1039))
  })

  it('r8d1039Level / isR8D1039 一致', () => {
    for (const key of Object.keys(R8D1039)) expect(r8d1039Level(key)).toBe(r8d1039Of(key)!.level)
    const hit = Object.keys(R8D1039).find((k) => r8d1039Level(k) >= 4)!
    expect(isR8D1039(hit)).toBe(true)
    expect(isR8D1039('nope')).toBe(false)
  })

  it('r8d1039Line 含文字', () => {
    const key = Object.keys(R8D1039)[0]
    expect(r8d1039Line(key)).toContain(r8d1039Of(key)!.text)
  })
})
