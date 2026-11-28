import { describe, it, expect } from 'vitest'
import { R8D0509, r8d0509Of, r8d0509Line, r8d0509Level, isR8D0509, r8d0509Ids } from '../shared/social/npcR8d0509'

describe('NPC 沉着神', () => {
  it('每人都有沉着神记录', () => {
    for (const key of Object.keys(R8D0509)) {
      const v = r8d0509Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0509Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0509)[0]
    const v = r8d0509Of(key)!
    v.text = '污染'
    expect(r8d0509Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0509Of(bad)).toBeNull()
      expect(r8d0509Line(bad)).toBe('')
      expect(r8d0509Level(bad)).toBe(0)
      expect(isR8D0509(bad)).toBe(false)
    }
  })

  it('r8d0509Ids 与表键一致', () => {
    expect(r8d0509Ids()).toEqual(Object.keys(R8D0509))
  })

  it('r8d0509Level / isR8D0509 一致', () => {
    for (const key of Object.keys(R8D0509)) expect(r8d0509Level(key)).toBe(r8d0509Of(key)!.level)
    const hit = Object.keys(R8D0509).find((k) => r8d0509Level(k) >= 4)!
    expect(isR8D0509(hit)).toBe(true)
    expect(isR8D0509('nope')).toBe(false)
  })

  it('r8d0509Line 含文字', () => {
    const key = Object.keys(R8D0509)[0]
    expect(r8d0509Line(key)).toContain(r8d0509Of(key)!.text)
  })
})
