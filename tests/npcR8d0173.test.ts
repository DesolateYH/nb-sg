import { describe, it, expect } from 'vitest'
import { R8D0173, r8d0173Of, r8d0173Line, r8d0173Level, isR8D0173, r8d0173Ids } from '../shared/social/npcR8d0173'

describe('NPC 豪迈感', () => {
  it('每人都有豪迈感记录', () => {
    for (const key of Object.keys(R8D0173)) {
      const v = r8d0173Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0173Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0173)[0]
    const v = r8d0173Of(key)!
    v.text = '污染'
    expect(r8d0173Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0173Of(bad)).toBeNull()
      expect(r8d0173Line(bad)).toBe('')
      expect(r8d0173Level(bad)).toBe(0)
      expect(isR8D0173(bad)).toBe(false)
    }
  })

  it('r8d0173Ids 与表键一致', () => {
    expect(r8d0173Ids()).toEqual(Object.keys(R8D0173))
  })

  it('r8d0173Level / isR8D0173 一致', () => {
    for (const key of Object.keys(R8D0173)) expect(r8d0173Level(key)).toBe(r8d0173Of(key)!.level)
    const hit = Object.keys(R8D0173).find((k) => r8d0173Level(k) >= 3)!
    expect(isR8D0173(hit)).toBe(true)
    expect(isR8D0173('nope')).toBe(false)
  })

  it('r8d0173Line 含文字', () => {
    const key = Object.keys(R8D0173)[0]
    expect(r8d0173Line(key)).toContain(r8d0173Of(key)!.text)
  })
})
