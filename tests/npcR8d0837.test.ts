import { describe, it, expect } from 'vitest'
import { R8D0837, r8d0837Of, r8d0837Line, r8d0837Level, isR8D0837, r8d0837Ids } from '../shared/social/npcR8d0837'

describe('NPC 宽容胆', () => {
  it('每人都有宽容胆记录', () => {
    for (const key of Object.keys(R8D0837)) {
      const v = r8d0837Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0837Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0837)[0]
    const v = r8d0837Of(key)!
    v.text = '污染'
    expect(r8d0837Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0837Of(bad)).toBeNull()
      expect(r8d0837Line(bad)).toBe('')
      expect(r8d0837Level(bad)).toBe(0)
      expect(isR8D0837(bad)).toBe(false)
    }
  })

  it('r8d0837Ids 与表键一致', () => {
    expect(r8d0837Ids()).toEqual(Object.keys(R8D0837))
  })

  it('r8d0837Level / isR8D0837 一致', () => {
    for (const key of Object.keys(R8D0837)) expect(r8d0837Level(key)).toBe(r8d0837Of(key)!.level)
    const hit = Object.keys(R8D0837).find((k) => r8d0837Level(k) >= 2)!
    expect(isR8D0837(hit)).toBe(true)
    expect(isR8D0837('nope')).toBe(false)
  })

  it('r8d0837Line 含文字', () => {
    const key = Object.keys(R8D0837)[0]
    expect(r8d0837Line(key)).toContain(r8d0837Of(key)!.text)
  })
})
