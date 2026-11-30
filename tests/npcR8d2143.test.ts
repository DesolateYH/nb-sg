import { describe, it, expect } from 'vitest'
import { R8D2143, r8d2143Of, r8d2143Line, r8d2143Level, isR8D2143, r8d2143Ids } from '../shared/social/npcR8d2143'

describe('NPC 谨慎姿', () => {
  it('每人都有谨慎姿记录', () => {
    for (const key of Object.keys(R8D2143)) {
      const v = r8d2143Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2143Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2143)[0]
    const v = r8d2143Of(key)!
    v.text = '污染'
    expect(r8d2143Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2143Of(bad)).toBeNull()
      expect(r8d2143Line(bad)).toBe('')
      expect(r8d2143Level(bad)).toBe(0)
      expect(isR8D2143(bad)).toBe(false)
    }
  })

  it('r8d2143Ids 与表键一致', () => {
    expect(r8d2143Ids()).toEqual(Object.keys(R8D2143))
  })

  it('r8d2143Level / isR8D2143 一致', () => {
    for (const key of Object.keys(R8D2143)) expect(r8d2143Level(key)).toBe(r8d2143Of(key)!.level)
    const hit = Object.keys(R8D2143).find((k) => r8d2143Level(k) >= 3)!
    expect(isR8D2143(hit)).toBe(true)
    expect(isR8D2143('nope')).toBe(false)
  })

  it('r8d2143Line 含文字', () => {
    const key = Object.keys(R8D2143)[0]
    expect(r8d2143Line(key)).toContain(r8d2143Of(key)!.text)
  })
})
