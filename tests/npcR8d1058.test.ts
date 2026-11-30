import { describe, it, expect } from 'vitest'
import { R8D1058, r8d1058Of, r8d1058Line, r8d1058Level, isR8D1058, r8d1058Ids } from '../shared/social/npcR8d1058'

describe('NPC 善良志', () => {
  it('每人都有善良志记录', () => {
    for (const key of Object.keys(R8D1058)) {
      const v = r8d1058Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1058Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1058)[0]
    const v = r8d1058Of(key)!
    v.text = '污染'
    expect(r8d1058Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1058Of(bad)).toBeNull()
      expect(r8d1058Line(bad)).toBe('')
      expect(r8d1058Level(bad)).toBe(0)
      expect(isR8D1058(bad)).toBe(false)
    }
  })

  it('r8d1058Ids 与表键一致', () => {
    expect(r8d1058Ids()).toEqual(Object.keys(R8D1058))
  })

  it('r8d1058Level / isR8D1058 一致', () => {
    for (const key of Object.keys(R8D1058)) expect(r8d1058Level(key)).toBe(r8d1058Of(key)!.level)
    const hit = Object.keys(R8D1058).find((k) => r8d1058Level(k) >= 3)!
    expect(isR8D1058(hit)).toBe(true)
    expect(isR8D1058('nope')).toBe(false)
  })

  it('r8d1058Line 含文字', () => {
    const key = Object.keys(R8D1058)[0]
    expect(r8d1058Line(key)).toContain(r8d1058Of(key)!.text)
  })
})
