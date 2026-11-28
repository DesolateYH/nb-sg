import { describe, it, expect } from 'vitest'
import { R8D0058, r8d0058Of, r8d0058Line, r8d0058Level, isR8D0058, r8d0058Ids } from '../shared/social/npcR8d0058'

describe('NPC 善良度', () => {
  it('每人都有善良度记录', () => {
    for (const key of Object.keys(R8D0058)) {
      const v = r8d0058Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0058Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0058)[0]
    const v = r8d0058Of(key)!
    v.text = '污染'
    expect(r8d0058Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0058Of(bad)).toBeNull()
      expect(r8d0058Line(bad)).toBe('')
      expect(r8d0058Level(bad)).toBe(0)
      expect(isR8D0058(bad)).toBe(false)
    }
  })

  it('r8d0058Ids 与表键一致', () => {
    expect(r8d0058Ids()).toEqual(Object.keys(R8D0058))
  })

  it('r8d0058Level / isR8D0058 一致', () => {
    for (const key of Object.keys(R8D0058)) expect(r8d0058Level(key)).toBe(r8d0058Of(key)!.level)
    const hit = Object.keys(R8D0058).find((k) => r8d0058Level(k) >= 3)!
    expect(isR8D0058(hit)).toBe(true)
    expect(isR8D0058('nope')).toBe(false)
  })

  it('r8d0058Line 含文字', () => {
    const key = Object.keys(R8D0058)[0]
    expect(r8d0058Line(key)).toContain(r8d0058Of(key)!.text)
  })
})
