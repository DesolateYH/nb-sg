import { describe, it, expect } from 'vitest'
import { R8D2509, r8d2509Of, r8d2509Line, r8d2509Level, isR8D2509, r8d2509Ids } from '../shared/social/npcR8d2509'

describe('NPC 沉着锐', () => {
  it('每人都有沉着锐记录', () => {
    for (const key of Object.keys(R8D2509)) {
      const v = r8d2509Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2509Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2509)[0]
    const v = r8d2509Of(key)!
    v.text = '污染'
    expect(r8d2509Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2509Of(bad)).toBeNull()
      expect(r8d2509Line(bad)).toBe('')
      expect(r8d2509Level(bad)).toBe(0)
      expect(isR8D2509(bad)).toBe(false)
    }
  })

  it('r8d2509Ids 与表键一致', () => {
    expect(r8d2509Ids()).toEqual(Object.keys(R8D2509))
  })

  it('r8d2509Level / isR8D2509 一致', () => {
    for (const key of Object.keys(R8D2509)) expect(r8d2509Level(key)).toBe(r8d2509Of(key)!.level)
    const hit = Object.keys(R8D2509).find((k) => r8d2509Level(k) >= 4)!
    expect(isR8D2509(hit)).toBe(true)
    expect(isR8D2509('nope')).toBe(false)
  })

  it('r8d2509Line 含文字', () => {
    const key = Object.keys(R8D2509)[0]
    expect(r8d2509Line(key)).toContain(r8d2509Of(key)!.text)
  })
})
