import { describe, it, expect } from 'vitest'
import { R8D0143, r8d0143Of, r8d0143Line, r8d0143Level, isR8D0143, r8d0143Ids } from '../shared/social/npcR8d0143'

describe('NPC 谨慎感', () => {
  it('每人都有谨慎感记录', () => {
    for (const key of Object.keys(R8D0143)) {
      const v = r8d0143Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0143Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0143)[0]
    const v = r8d0143Of(key)!
    v.text = '污染'
    expect(r8d0143Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0143Of(bad)).toBeNull()
      expect(r8d0143Line(bad)).toBe('')
      expect(r8d0143Level(bad)).toBe(0)
      expect(isR8D0143(bad)).toBe(false)
    }
  })

  it('r8d0143Ids 与表键一致', () => {
    expect(r8d0143Ids()).toEqual(Object.keys(R8D0143))
  })

  it('r8d0143Level / isR8D0143 一致', () => {
    for (const key of Object.keys(R8D0143)) expect(r8d0143Level(key)).toBe(r8d0143Of(key)!.level)
    const hit = Object.keys(R8D0143).find((k) => r8d0143Level(k) >= 3)!
    expect(isR8D0143(hit)).toBe(true)
    expect(isR8D0143('nope')).toBe(false)
  })

  it('r8d0143Line 含文字', () => {
    const key = Object.keys(R8D0143)[0]
    expect(r8d0143Line(key)).toContain(r8d0143Of(key)!.text)
  })
})
