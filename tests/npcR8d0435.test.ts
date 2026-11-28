import { describe, it, expect } from 'vitest'
import { R8D0435, r8d0435Of, r8d0435Line, r8d0435Level, isR8D0435, r8d0435Ids } from '../shared/social/npcR8d0435'

describe('NPC 豁达气', () => {
  it('每人都有豁达气记录', () => {
    for (const key of Object.keys(R8D0435)) {
      const v = r8d0435Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0435Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0435)[0]
    const v = r8d0435Of(key)!
    v.text = '污染'
    expect(r8d0435Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0435Of(bad)).toBeNull()
      expect(r8d0435Line(bad)).toBe('')
      expect(r8d0435Level(bad)).toBe(0)
      expect(isR8D0435(bad)).toBe(false)
    }
  })

  it('r8d0435Ids 与表键一致', () => {
    expect(r8d0435Ids()).toEqual(Object.keys(R8D0435))
  })

  it('r8d0435Level / isR8D0435 一致', () => {
    for (const key of Object.keys(R8D0435)) expect(r8d0435Level(key)).toBe(r8d0435Of(key)!.level)
    const hit = Object.keys(R8D0435).find((k) => r8d0435Level(k) >= 5)!
    expect(isR8D0435(hit)).toBe(true)
    expect(isR8D0435('nope')).toBe(false)
  })

  it('r8d0435Line 含文字', () => {
    const key = Object.keys(R8D0435)[0]
    expect(r8d0435Line(key)).toContain(r8d0435Of(key)!.text)
  })
})
