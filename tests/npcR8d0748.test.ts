import { describe, it, expect } from 'vitest'
import { R8D0748, r8d0748Of, r8d0748Line, r8d0748Level, isR8D0748, r8d0748Ids } from '../shared/social/npcR8d0748'

describe('NPC 老练骨', () => {
  it('每人都有老练骨记录', () => {
    for (const key of Object.keys(R8D0748)) {
      const v = r8d0748Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0748Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0748)[0]
    const v = r8d0748Of(key)!
    v.text = '污染'
    expect(r8d0748Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0748Of(bad)).toBeNull()
      expect(r8d0748Line(bad)).toBe('')
      expect(r8d0748Level(bad)).toBe(0)
      expect(isR8D0748(bad)).toBe(false)
    }
  })

  it('r8d0748Ids 与表键一致', () => {
    expect(r8d0748Ids()).toEqual(Object.keys(R8D0748))
  })

  it('r8d0748Level / isR8D0748 一致', () => {
    for (const key of Object.keys(R8D0748)) expect(r8d0748Level(key)).toBe(r8d0748Of(key)!.level)
    const hit = Object.keys(R8D0748).find((k) => r8d0748Level(k) >= 3)!
    expect(isR8D0748(hit)).toBe(true)
    expect(isR8D0748('nope')).toBe(false)
  })

  it('r8d0748Line 含文字', () => {
    const key = Object.keys(R8D0748)[0]
    expect(r8d0748Line(key)).toContain(r8d0748Of(key)!.text)
  })
})
