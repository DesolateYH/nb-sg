import { describe, it, expect } from 'vitest'
import { R8D1376, r8d1376Of, r8d1376Line, r8d1376Level, isR8D1376, r8d1376Ids } from '../shared/social/npcR8d1376'

describe('NPC 直率念', () => {
  it('每人都有直率念记录', () => {
    for (const key of Object.keys(R8D1376)) {
      const v = r8d1376Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1376Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1376)[0]
    const v = r8d1376Of(key)!
    v.text = '污染'
    expect(r8d1376Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1376Of(bad)).toBeNull()
      expect(r8d1376Line(bad)).toBe('')
      expect(r8d1376Level(bad)).toBe(0)
      expect(isR8D1376(bad)).toBe(false)
    }
  })

  it('r8d1376Ids 与表键一致', () => {
    expect(r8d1376Ids()).toEqual(Object.keys(R8D1376))
  })

  it('r8d1376Level / isR8D1376 一致', () => {
    for (const key of Object.keys(R8D1376)) expect(r8d1376Level(key)).toBe(r8d1376Of(key)!.level)
    const hit = Object.keys(R8D1376).find((k) => r8d1376Level(k) >= 1)!
    expect(isR8D1376(hit)).toBe(true)
    expect(isR8D1376('nope')).toBe(false)
  })

  it('r8d1376Line 含文字', () => {
    const key = Object.keys(R8D1376)[0]
    expect(r8d1376Line(key)).toContain(r8d1376Of(key)!.text)
  })
})
