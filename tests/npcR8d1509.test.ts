import { describe, it, expect } from 'vitest'
import { R8D1509, r8d1509Of, r8d1509Line, r8d1509Level, isR8D1509, r8d1509Ids } from '../shared/social/npcR8d1509'

describe('NPC 沉着见', () => {
  it('每人都有沉着见记录', () => {
    for (const key of Object.keys(R8D1509)) {
      const v = r8d1509Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1509Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1509)[0]
    const v = r8d1509Of(key)!
    v.text = '污染'
    expect(r8d1509Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1509Of(bad)).toBeNull()
      expect(r8d1509Line(bad)).toBe('')
      expect(r8d1509Level(bad)).toBe(0)
      expect(isR8D1509(bad)).toBe(false)
    }
  })

  it('r8d1509Ids 与表键一致', () => {
    expect(r8d1509Ids()).toEqual(Object.keys(R8D1509))
  })

  it('r8d1509Level / isR8D1509 一致', () => {
    for (const key of Object.keys(R8D1509)) expect(r8d1509Level(key)).toBe(r8d1509Of(key)!.level)
    const hit = Object.keys(R8D1509).find((k) => r8d1509Level(k) >= 4)!
    expect(isR8D1509(hit)).toBe(true)
    expect(isR8D1509('nope')).toBe(false)
  })

  it('r8d1509Line 含文字', () => {
    const key = Object.keys(R8D1509)[0]
    expect(r8d1509Line(key)).toContain(r8d1509Of(key)!.text)
  })
})
