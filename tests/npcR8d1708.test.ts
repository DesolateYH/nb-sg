import { describe, it, expect } from 'vitest'
import { R8D1708, r8d1708Of, r8d1708Line, r8d1708Level, isR8D1708, r8d1708Ids } from '../shared/social/npcR8d1708'

describe('NPC 沉稳品', () => {
  it('每人都有沉稳品记录', () => {
    for (const key of Object.keys(R8D1708)) {
      const v = r8d1708Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1708Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1708)[0]
    const v = r8d1708Of(key)!
    v.text = '污染'
    expect(r8d1708Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1708Of(bad)).toBeNull()
      expect(r8d1708Line(bad)).toBe('')
      expect(r8d1708Level(bad)).toBe(0)
      expect(isR8D1708(bad)).toBe(false)
    }
  })

  it('r8d1708Ids 与表键一致', () => {
    expect(r8d1708Ids()).toEqual(Object.keys(R8D1708))
  })

  it('r8d1708Level / isR8D1708 一致', () => {
    for (const key of Object.keys(R8D1708)) expect(r8d1708Level(key)).toBe(r8d1708Of(key)!.level)
    const hit = Object.keys(R8D1708).find((k) => r8d1708Level(k) >= 3)!
    expect(isR8D1708(hit)).toBe(true)
    expect(isR8D1708('nope')).toBe(false)
  })

  it('r8d1708Line 含文字', () => {
    const key = Object.keys(R8D1708)[0]
    expect(r8d1708Line(key)).toContain(r8d1708Of(key)!.text)
  })
})
