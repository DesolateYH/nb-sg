import { describe, it, expect } from 'vitest'
import { R8D2397, r8d2397Of, r8d2397Line, r8d2397Level, isR8D2397, r8d2397Ids } from '../shared/social/npcR8d2397'

describe('NPC 恒心魂', () => {
  it('每人都有恒心魂记录', () => {
    for (const key of Object.keys(R8D2397)) {
      const v = r8d2397Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2397Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2397)[0]
    const v = r8d2397Of(key)!
    v.text = '污染'
    expect(r8d2397Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2397Of(bad)).toBeNull()
      expect(r8d2397Line(bad)).toBe('')
      expect(r8d2397Level(bad)).toBe(0)
      expect(isR8D2397(bad)).toBe(false)
    }
  })

  it('r8d2397Ids 与表键一致', () => {
    expect(r8d2397Ids()).toEqual(Object.keys(R8D2397))
  })

  it('r8d2397Level / isR8D2397 一致', () => {
    for (const key of Object.keys(R8D2397)) expect(r8d2397Level(key)).toBe(r8d2397Of(key)!.level)
    const hit = Object.keys(R8D2397).find((k) => r8d2397Level(k) >= 2)!
    expect(isR8D2397(hit)).toBe(true)
    expect(isR8D2397('nope')).toBe(false)
  })

  it('r8d2397Line 含文字', () => {
    const key = Object.keys(R8D2397)[0]
    expect(r8d2397Line(key)).toContain(r8d2397Of(key)!.text)
  })
})
