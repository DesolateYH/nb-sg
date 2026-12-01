import { describe, it, expect } from 'vitest'
import { R8D2633, r8d2633Of, r8d2633Line, r8d2633Level, isR8D2633, r8d2633Ids } from '../shared/social/npcR8d2633'

describe('NPC 开朗韧', () => {
  it('每人都有开朗韧记录', () => {
    for (const key of Object.keys(R8D2633)) {
      const v = r8d2633Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2633Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2633)[0]
    const v = r8d2633Of(key)!
    v.text = '污染'
    expect(r8d2633Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2633Of(bad)).toBeNull()
      expect(r8d2633Line(bad)).toBe('')
      expect(r8d2633Level(bad)).toBe(0)
      expect(isR8D2633(bad)).toBe(false)
    }
  })

  it('r8d2633Ids 与表键一致', () => {
    expect(r8d2633Ids()).toEqual(Object.keys(R8D2633))
  })

  it('r8d2633Level / isR8D2633 一致', () => {
    for (const key of Object.keys(R8D2633)) expect(r8d2633Level(key)).toBe(r8d2633Of(key)!.level)
    const hit = Object.keys(R8D2633).find((k) => r8d2633Level(k) >= 3)!
    expect(isR8D2633(hit)).toBe(true)
    expect(isR8D2633('nope')).toBe(false)
  })

  it('r8d2633Line 含文字', () => {
    const key = Object.keys(R8D2633)[0]
    expect(r8d2633Line(key)).toContain(r8d2633Of(key)!.text)
  })
})
