import { describe, it, expect } from 'vitest'
import { R8D0708, r8d0708Of, r8d0708Line, r8d0708Level, isR8D0708, r8d0708Ids } from '../shared/social/npcR8d0708'

describe('NPC 沉稳骨', () => {
  it('每人都有沉稳骨记录', () => {
    for (const key of Object.keys(R8D0708)) {
      const v = r8d0708Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0708Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0708)[0]
    const v = r8d0708Of(key)!
    v.text = '污染'
    expect(r8d0708Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0708Of(bad)).toBeNull()
      expect(r8d0708Line(bad)).toBe('')
      expect(r8d0708Level(bad)).toBe(0)
      expect(isR8D0708(bad)).toBe(false)
    }
  })

  it('r8d0708Ids 与表键一致', () => {
    expect(r8d0708Ids()).toEqual(Object.keys(R8D0708))
  })

  it('r8d0708Level / isR8D0708 一致', () => {
    for (const key of Object.keys(R8D0708)) expect(r8d0708Level(key)).toBe(r8d0708Of(key)!.level)
    const hit = Object.keys(R8D0708).find((k) => r8d0708Level(k) >= 3)!
    expect(isR8D0708(hit)).toBe(true)
    expect(isR8D0708('nope')).toBe(false)
  })

  it('r8d0708Line 含文字', () => {
    const key = Object.keys(R8D0708)[0]
    expect(r8d0708Line(key)).toContain(r8d0708Of(key)!.text)
  })
})
