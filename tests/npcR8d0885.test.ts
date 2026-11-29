import { describe, it, expect } from 'vitest'
import { R8D0885, r8d0885Of, r8d0885Line, r8d0885Level, isR8D0885, r8d0885Ids } from '../shared/social/npcR8d0885'

describe('NPC 节俭胆', () => {
  it('每人都有节俭胆记录', () => {
    for (const key of Object.keys(R8D0885)) {
      const v = r8d0885Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0885Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0885)[0]
    const v = r8d0885Of(key)!
    v.text = '污染'
    expect(r8d0885Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0885Of(bad)).toBeNull()
      expect(r8d0885Line(bad)).toBe('')
      expect(r8d0885Level(bad)).toBe(0)
      expect(isR8D0885(bad)).toBe(false)
    }
  })

  it('r8d0885Ids 与表键一致', () => {
    expect(r8d0885Ids()).toEqual(Object.keys(R8D0885))
  })

  it('r8d0885Level / isR8D0885 一致', () => {
    for (const key of Object.keys(R8D0885)) expect(r8d0885Level(key)).toBe(r8d0885Of(key)!.level)
    const hit = Object.keys(R8D0885).find((k) => r8d0885Level(k) >= 5)!
    expect(isR8D0885(hit)).toBe(true)
    expect(isR8D0885('nope')).toBe(false)
  })

  it('r8d0885Line 含文字', () => {
    const key = Object.keys(R8D0885)[0]
    expect(r8d0885Line(key)).toContain(r8d0885Of(key)!.text)
  })
})
