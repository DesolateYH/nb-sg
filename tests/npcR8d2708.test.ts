import { describe, it, expect } from 'vitest'
import { R8D2708, r8d2708Of, r8d2708Line, r8d2708Level, isR8D2708, r8d2708Ids } from '../shared/social/npcR8d2708'

describe('NPC 沉稳朗', () => {
  it('每人都有沉稳朗记录', () => {
    for (const key of Object.keys(R8D2708)) {
      const v = r8d2708Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2708Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2708)[0]
    const v = r8d2708Of(key)!
    v.text = '污染'
    expect(r8d2708Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2708Of(bad)).toBeNull()
      expect(r8d2708Line(bad)).toBe('')
      expect(r8d2708Level(bad)).toBe(0)
      expect(isR8D2708(bad)).toBe(false)
    }
  })

  it('r8d2708Ids 与表键一致', () => {
    expect(r8d2708Ids()).toEqual(Object.keys(R8D2708))
  })

  it('r8d2708Level / isR8D2708 一致', () => {
    for (const key of Object.keys(R8D2708)) expect(r8d2708Level(key)).toBe(r8d2708Of(key)!.level)
    const hit = Object.keys(R8D2708).find((k) => r8d2708Level(k) >= 3)!
    expect(isR8D2708(hit)).toBe(true)
    expect(isR8D2708('nope')).toBe(false)
  })

  it('r8d2708Line 含文字', () => {
    const key = Object.keys(R8D2708)[0]
    expect(r8d2708Line(key)).toContain(r8d2708Of(key)!.text)
  })
})
