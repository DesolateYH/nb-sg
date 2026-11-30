import { describe, it, expect } from 'vitest'
import { R8D1799, r8d1799Of, r8d1799Line, r8d1799Level, isR8D1799, r8d1799Ids } from '../shared/social/npcR8d1799'

describe('NPC 机智品', () => {
  it('每人都有机智品记录', () => {
    for (const key of Object.keys(R8D1799)) {
      const v = r8d1799Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1799Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1799)[0]
    const v = r8d1799Of(key)!
    v.text = '污染'
    expect(r8d1799Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1799Of(bad)).toBeNull()
      expect(r8d1799Line(bad)).toBe('')
      expect(r8d1799Level(bad)).toBe(0)
      expect(isR8D1799(bad)).toBe(false)
    }
  })

  it('r8d1799Ids 与表键一致', () => {
    expect(r8d1799Ids()).toEqual(Object.keys(R8D1799))
  })

  it('r8d1799Level / isR8D1799 一致', () => {
    for (const key of Object.keys(R8D1799)) expect(r8d1799Level(key)).toBe(r8d1799Of(key)!.level)
    const hit = Object.keys(R8D1799).find((k) => r8d1799Level(k) >= 4)!
    expect(isR8D1799(hit)).toBe(true)
    expect(isR8D1799('nope')).toBe(false)
  })

  it('r8d1799Line 含文字', () => {
    const key = Object.keys(R8D1799)[0]
    expect(r8d1799Line(key)).toContain(r8d1799Of(key)!.text)
  })
})
