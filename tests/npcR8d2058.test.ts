import { describe, it, expect } from 'vitest'
import { R8D2058, r8d2058Of, r8d2058Line, r8d2058Level, isR8D2058, r8d2058Ids } from '../shared/social/npcR8d2058'

describe('NPC 善良风', () => {
  it('每人都有善良风记录', () => {
    for (const key of Object.keys(R8D2058)) {
      const v = r8d2058Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2058Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2058)[0]
    const v = r8d2058Of(key)!
    v.text = '污染'
    expect(r8d2058Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2058Of(bad)).toBeNull()
      expect(r8d2058Line(bad)).toBe('')
      expect(r8d2058Level(bad)).toBe(0)
      expect(isR8D2058(bad)).toBe(false)
    }
  })

  it('r8d2058Ids 与表键一致', () => {
    expect(r8d2058Ids()).toEqual(Object.keys(R8D2058))
  })

  it('r8d2058Level / isR8D2058 一致', () => {
    for (const key of Object.keys(R8D2058)) expect(r8d2058Level(key)).toBe(r8d2058Of(key)!.level)
    const hit = Object.keys(R8D2058).find((k) => r8d2058Level(k) >= 3)!
    expect(isR8D2058(hit)).toBe(true)
    expect(isR8D2058('nope')).toBe(false)
  })

  it('r8d2058Line 含文字', () => {
    const key = Object.keys(R8D2058)[0]
    expect(r8d2058Line(key)).toContain(r8d2058Of(key)!.text)
  })
})
