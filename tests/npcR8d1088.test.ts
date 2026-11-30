import { describe, it, expect } from 'vitest'
import { R8D1088, r8d1088Of, r8d1088Line, r8d1088Level, isR8D1088, r8d1088Ids } from '../shared/social/npcR8d1088'

describe('NPC 清白志', () => {
  it('每人都有清白志记录', () => {
    for (const key of Object.keys(R8D1088)) {
      const v = r8d1088Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1088Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1088)[0]
    const v = r8d1088Of(key)!
    v.text = '污染'
    expect(r8d1088Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1088Of(bad)).toBeNull()
      expect(r8d1088Line(bad)).toBe('')
      expect(r8d1088Level(bad)).toBe(0)
      expect(isR8D1088(bad)).toBe(false)
    }
  })

  it('r8d1088Ids 与表键一致', () => {
    expect(r8d1088Ids()).toEqual(Object.keys(R8D1088))
  })

  it('r8d1088Level / isR8D1088 一致', () => {
    for (const key of Object.keys(R8D1088)) expect(r8d1088Level(key)).toBe(r8d1088Of(key)!.level)
    const hit = Object.keys(R8D1088).find((k) => r8d1088Level(k) >= 3)!
    expect(isR8D1088(hit)).toBe(true)
    expect(isR8D1088('nope')).toBe(false)
  })

  it('r8d1088Line 含文字', () => {
    const key = Object.keys(R8D1088)[0]
    expect(r8d1088Line(key)).toContain(r8d1088Of(key)!.text)
  })
})
