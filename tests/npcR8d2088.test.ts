import { describe, it, expect } from 'vitest'
import { R8D2088, r8d2088Of, r8d2088Line, r8d2088Level, isR8D2088, r8d2088Ids } from '../shared/social/npcR8d2088'

describe('NPC 清白风', () => {
  it('每人都有清白风记录', () => {
    for (const key of Object.keys(R8D2088)) {
      const v = r8d2088Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2088Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2088)[0]
    const v = r8d2088Of(key)!
    v.text = '污染'
    expect(r8d2088Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2088Of(bad)).toBeNull()
      expect(r8d2088Line(bad)).toBe('')
      expect(r8d2088Level(bad)).toBe(0)
      expect(isR8D2088(bad)).toBe(false)
    }
  })

  it('r8d2088Ids 与表键一致', () => {
    expect(r8d2088Ids()).toEqual(Object.keys(R8D2088))
  })

  it('r8d2088Level / isR8D2088 一致', () => {
    for (const key of Object.keys(R8D2088)) expect(r8d2088Level(key)).toBe(r8d2088Of(key)!.level)
    const hit = Object.keys(R8D2088).find((k) => r8d2088Level(k) >= 3)!
    expect(isR8D2088(hit)).toBe(true)
    expect(isR8D2088('nope')).toBe(false)
  })

  it('r8d2088Line 含文字', () => {
    const key = Object.keys(R8D2088)[0]
    expect(r8d2088Line(key)).toContain(r8d2088Of(key)!.text)
  })
})
