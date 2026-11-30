import { describe, it, expect } from 'vitest'
import { R8D1578, r8d1578Of, r8d1578Line, r8d1578Level, isR8D1578, r8d1578Ids } from '../shared/social/npcR8d1578'

describe('NPC 真诚见', () => {
  it('每人都有真诚见记录', () => {
    for (const key of Object.keys(R8D1578)) {
      const v = r8d1578Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1578Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1578)[0]
    const v = r8d1578Of(key)!
    v.text = '污染'
    expect(r8d1578Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1578Of(bad)).toBeNull()
      expect(r8d1578Line(bad)).toBe('')
      expect(r8d1578Level(bad)).toBe(0)
      expect(isR8D1578(bad)).toBe(false)
    }
  })

  it('r8d1578Ids 与表键一致', () => {
    expect(r8d1578Ids()).toEqual(Object.keys(R8D1578))
  })

  it('r8d1578Level / isR8D1578 一致', () => {
    for (const key of Object.keys(R8D1578)) expect(r8d1578Level(key)).toBe(r8d1578Of(key)!.level)
    const hit = Object.keys(R8D1578).find((k) => r8d1578Level(k) >= 3)!
    expect(isR8D1578(hit)).toBe(true)
    expect(isR8D1578('nope')).toBe(false)
  })

  it('r8d1578Line 含文字', () => {
    const key = Object.keys(R8D1578)[0]
    expect(r8d1578Line(key)).toContain(r8d1578Of(key)!.text)
  })
})
