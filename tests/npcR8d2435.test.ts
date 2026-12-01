import { describe, it, expect } from 'vitest'
import { R8D2435, r8d2435Of, r8d2435Line, r8d2435Level, isR8D2435, r8d2435Ids } from '../shared/social/npcR8d2435'

describe('NPC 豁达魄', () => {
  it('每人都有豁达魄记录', () => {
    for (const key of Object.keys(R8D2435)) {
      const v = r8d2435Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2435Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2435)[0]
    const v = r8d2435Of(key)!
    v.text = '污染'
    expect(r8d2435Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2435Of(bad)).toBeNull()
      expect(r8d2435Line(bad)).toBe('')
      expect(r8d2435Level(bad)).toBe(0)
      expect(isR8D2435(bad)).toBe(false)
    }
  })

  it('r8d2435Ids 与表键一致', () => {
    expect(r8d2435Ids()).toEqual(Object.keys(R8D2435))
  })

  it('r8d2435Level / isR8D2435 一致', () => {
    for (const key of Object.keys(R8D2435)) expect(r8d2435Level(key)).toBe(r8d2435Of(key)!.level)
    const hit = Object.keys(R8D2435).find((k) => r8d2435Level(k) >= 5)!
    expect(isR8D2435(hit)).toBe(true)
    expect(isR8D2435('nope')).toBe(false)
  })

  it('r8d2435Line 含文字', () => {
    const key = Object.keys(R8D2435)[0]
    expect(r8d2435Line(key)).toContain(r8d2435Of(key)!.text)
  })
})
