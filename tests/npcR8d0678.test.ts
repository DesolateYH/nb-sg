import { describe, it, expect } from 'vitest'
import { R8D0678, r8d0678Of, r8d0678Line, r8d0678Level, isR8D0678, r8d0678Ids } from '../shared/social/npcR8d0678'

describe('NPC 真诚韵', () => {
  it('每人都有真诚韵记录', () => {
    for (const key of Object.keys(R8D0678)) {
      const v = r8d0678Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0678Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0678)[0]
    const v = r8d0678Of(key)!
    v.text = '污染'
    expect(r8d0678Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0678Of(bad)).toBeNull()
      expect(r8d0678Line(bad)).toBe('')
      expect(r8d0678Level(bad)).toBe(0)
      expect(isR8D0678(bad)).toBe(false)
    }
  })

  it('r8d0678Ids 与表键一致', () => {
    expect(r8d0678Ids()).toEqual(Object.keys(R8D0678))
  })

  it('r8d0678Level / isR8D0678 一致', () => {
    for (const key of Object.keys(R8D0678)) expect(r8d0678Level(key)).toBe(r8d0678Of(key)!.level)
    const hit = Object.keys(R8D0678).find((k) => r8d0678Level(k) >= 3)!
    expect(isR8D0678(hit)).toBe(true)
    expect(isR8D0678('nope')).toBe(false)
  })

  it('r8d0678Line 含文字', () => {
    const key = Object.keys(R8D0678)[0]
    expect(r8d0678Line(key)).toContain(r8d0678Of(key)!.text)
  })
})
