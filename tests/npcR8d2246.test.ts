import { describe, it, expect } from 'vitest'
import { R8D2246, r8d2246Of, r8d2246Line, r8d2246Level, isR8D2246, r8d2246Ids } from '../shared/social/npcR8d2246'

describe('NPC 机警态', () => {
  it('每人都有机警态记录', () => {
    for (const key of Object.keys(R8D2246)) {
      const v = r8d2246Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2246Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2246)[0]
    const v = r8d2246Of(key)!
    v.text = '污染'
    expect(r8d2246Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2246Of(bad)).toBeNull()
      expect(r8d2246Line(bad)).toBe('')
      expect(r8d2246Level(bad)).toBe(0)
      expect(isR8D2246(bad)).toBe(false)
    }
  })

  it('r8d2246Ids 与表键一致', () => {
    expect(r8d2246Ids()).toEqual(Object.keys(R8D2246))
  })

  it('r8d2246Level / isR8D2246 一致', () => {
    for (const key of Object.keys(R8D2246)) expect(r8d2246Level(key)).toBe(r8d2246Of(key)!.level)
    const hit = Object.keys(R8D2246).find((k) => r8d2246Level(k) >= 1)!
    expect(isR8D2246(hit)).toBe(true)
    expect(isR8D2246('nope')).toBe(false)
  })

  it('r8d2246Line 含文字', () => {
    const key = Object.keys(R8D2246)[0]
    expect(r8d2246Line(key)).toContain(r8d2246Of(key)!.text)
  })
})
