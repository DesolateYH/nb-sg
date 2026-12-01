import { describe, it, expect } from 'vitest'
import { R8D2678, r8d2678Of, r8d2678Line, r8d2678Level, isR8D2678, r8d2678Ids } from '../shared/social/npcR8d2678'

describe('NPC 真诚韧', () => {
  it('每人都有真诚韧记录', () => {
    for (const key of Object.keys(R8D2678)) {
      const v = r8d2678Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2678Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2678)[0]
    const v = r8d2678Of(key)!
    v.text = '污染'
    expect(r8d2678Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2678Of(bad)).toBeNull()
      expect(r8d2678Line(bad)).toBe('')
      expect(r8d2678Level(bad)).toBe(0)
      expect(isR8D2678(bad)).toBe(false)
    }
  })

  it('r8d2678Ids 与表键一致', () => {
    expect(r8d2678Ids()).toEqual(Object.keys(R8D2678))
  })

  it('r8d2678Level / isR8D2678 一致', () => {
    for (const key of Object.keys(R8D2678)) expect(r8d2678Level(key)).toBe(r8d2678Of(key)!.level)
    const hit = Object.keys(R8D2678).find((k) => r8d2678Level(k) >= 3)!
    expect(isR8D2678(hit)).toBe(true)
    expect(isR8D2678('nope')).toBe(false)
  })

  it('r8d2678Line 含文字', () => {
    const key = Object.keys(R8D2678)[0]
    expect(r8d2678Line(key)).toContain(r8d2678Of(key)!.text)
  })
})
