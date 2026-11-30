import { describe, it, expect } from 'vitest'
import { R8D1435, r8d1435Of, r8d1435Line, r8d1435Level, isR8D1435, r8d1435Ids } from '../shared/social/npcR8d1435'

describe('NPC 豁达思', () => {
  it('每人都有豁达思记录', () => {
    for (const key of Object.keys(R8D1435)) {
      const v = r8d1435Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1435Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1435)[0]
    const v = r8d1435Of(key)!
    v.text = '污染'
    expect(r8d1435Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1435Of(bad)).toBeNull()
      expect(r8d1435Line(bad)).toBe('')
      expect(r8d1435Level(bad)).toBe(0)
      expect(isR8D1435(bad)).toBe(false)
    }
  })

  it('r8d1435Ids 与表键一致', () => {
    expect(r8d1435Ids()).toEqual(Object.keys(R8D1435))
  })

  it('r8d1435Level / isR8D1435 一致', () => {
    for (const key of Object.keys(R8D1435)) expect(r8d1435Level(key)).toBe(r8d1435Of(key)!.level)
    const hit = Object.keys(R8D1435).find((k) => r8d1435Level(k) >= 5)!
    expect(isR8D1435(hit)).toBe(true)
    expect(isR8D1435('nope')).toBe(false)
  })

  it('r8d1435Line 含文字', () => {
    const key = Object.keys(R8D1435)[0]
    expect(r8d1435Line(key)).toContain(r8d1435Of(key)!.text)
  })
})
