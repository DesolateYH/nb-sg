import { describe, it, expect } from 'vitest'
import { R8D1092, r8d1092Of, r8d1092Line, r8d1092Level, isR8D1092, r8d1092Ids } from '../shared/social/npcR8d1092'

describe('NPC 担当志', () => {
  it('每人都有担当志记录', () => {
    for (const key of Object.keys(R8D1092)) {
      const v = r8d1092Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1092Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1092)[0]
    const v = r8d1092Of(key)!
    v.text = '污染'
    expect(r8d1092Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1092Of(bad)).toBeNull()
      expect(r8d1092Line(bad)).toBe('')
      expect(r8d1092Level(bad)).toBe(0)
      expect(isR8D1092(bad)).toBe(false)
    }
  })

  it('r8d1092Ids 与表键一致', () => {
    expect(r8d1092Ids()).toEqual(Object.keys(R8D1092))
  })

  it('r8d1092Level / isR8D1092 一致', () => {
    for (const key of Object.keys(R8D1092)) expect(r8d1092Level(key)).toBe(r8d1092Of(key)!.level)
    const hit = Object.keys(R8D1092).find((k) => r8d1092Level(k) >= 2)!
    expect(isR8D1092(hit)).toBe(true)
    expect(isR8D1092('nope')).toBe(false)
  })

  it('r8d1092Line 含文字', () => {
    const key = Object.keys(R8D1092)[0]
    expect(r8d1092Line(key)).toContain(r8d1092Of(key)!.text)
  })
})
