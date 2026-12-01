import { describe, it, expect } from 'vitest'
import { R8D2966, r8d2966Of, r8d2966Line, r8d2966Level, isR8D2966, r8d2966Ids } from '../shared/social/npcR8d2966'

describe('NPC 自强穆', () => {
  it('每人都有自强穆记录', () => {
    for (const key of Object.keys(R8D2966)) {
      const v = r8d2966Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2966Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2966)[0]
    const v = r8d2966Of(key)!
    v.text = '污染'
    expect(r8d2966Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2966Of(bad)).toBeNull()
      expect(r8d2966Line(bad)).toBe('')
      expect(r8d2966Level(bad)).toBe(0)
      expect(isR8D2966(bad)).toBe(false)
    }
  })

  it('r8d2966Ids 与表键一致', () => {
    expect(r8d2966Ids()).toEqual(Object.keys(R8D2966))
  })

  it('r8d2966Level / isR8D2966 一致', () => {
    for (const key of Object.keys(R8D2966)) expect(r8d2966Level(key)).toBe(r8d2966Of(key)!.level)
    const hit = Object.keys(R8D2966).find((k) => r8d2966Level(k) >= 1)!
    expect(isR8D2966(hit)).toBe(true)
    expect(isR8D2966('nope')).toBe(false)
  })

  it('r8d2966Line 含文字', () => {
    const key = Object.keys(R8D2966)[0]
    expect(r8d2966Line(key)).toContain(r8d2966Of(key)!.text)
  })
})
