import { describe, it, expect } from 'vitest'
import { R8D1397, r8d1397Of, r8d1397Line, r8d1397Level, isR8D1397, r8d1397Ids } from '../shared/social/npcR8d1397'

describe('NPC 恒心念', () => {
  it('每人都有恒心念记录', () => {
    for (const key of Object.keys(R8D1397)) {
      const v = r8d1397Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1397Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1397)[0]
    const v = r8d1397Of(key)!
    v.text = '污染'
    expect(r8d1397Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1397Of(bad)).toBeNull()
      expect(r8d1397Line(bad)).toBe('')
      expect(r8d1397Level(bad)).toBe(0)
      expect(isR8D1397(bad)).toBe(false)
    }
  })

  it('r8d1397Ids 与表键一致', () => {
    expect(r8d1397Ids()).toEqual(Object.keys(R8D1397))
  })

  it('r8d1397Level / isR8D1397 一致', () => {
    for (const key of Object.keys(R8D1397)) expect(r8d1397Level(key)).toBe(r8d1397Of(key)!.level)
    const hit = Object.keys(R8D1397).find((k) => r8d1397Level(k) >= 2)!
    expect(isR8D1397(hit)).toBe(true)
    expect(isR8D1397('nope')).toBe(false)
  })

  it('r8d1397Line 含文字', () => {
    const key = Object.keys(R8D1397)[0]
    expect(r8d1397Line(key)).toContain(r8d1397Of(key)!.text)
  })
})
