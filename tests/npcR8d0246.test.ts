import { describe, it, expect } from 'vitest'
import { R8D0246, r8d0246Of, r8d0246Line, r8d0246Level, isR8D0246, r8d0246Ids } from '../shared/social/npcR8d0246'

describe('NPC 机警性', () => {
  it('每人都有机警性记录', () => {
    for (const key of Object.keys(R8D0246)) {
      const v = r8d0246Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0246Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0246)[0]
    const v = r8d0246Of(key)!
    v.text = '污染'
    expect(r8d0246Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0246Of(bad)).toBeNull()
      expect(r8d0246Line(bad)).toBe('')
      expect(r8d0246Level(bad)).toBe(0)
      expect(isR8D0246(bad)).toBe(false)
    }
  })

  it('r8d0246Ids 与表键一致', () => {
    expect(r8d0246Ids()).toEqual(Object.keys(R8D0246))
  })

  it('r8d0246Level / isR8D0246 一致', () => {
    for (const key of Object.keys(R8D0246)) expect(r8d0246Level(key)).toBe(r8d0246Of(key)!.level)
    const hit = Object.keys(R8D0246).find((k) => r8d0246Level(k) >= 1)!
    expect(isR8D0246(hit)).toBe(true)
    expect(isR8D0246('nope')).toBe(false)
  })

  it('r8d0246Line 含文字', () => {
    const key = Object.keys(R8D0246)[0]
    expect(r8d0246Line(key)).toContain(r8d0246Of(key)!.text)
  })
})
