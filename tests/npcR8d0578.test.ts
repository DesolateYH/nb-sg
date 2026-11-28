import { describe, it, expect } from 'vitest'
import { R8D0578, r8d0578Of, r8d0578Line, r8d0578Level, isR8D0578, r8d0578Ids } from '../shared/social/npcR8d0578'

describe('NPC 真诚神', () => {
  it('每人都有真诚神记录', () => {
    for (const key of Object.keys(R8D0578)) {
      const v = r8d0578Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0578Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0578)[0]
    const v = r8d0578Of(key)!
    v.text = '污染'
    expect(r8d0578Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0578Of(bad)).toBeNull()
      expect(r8d0578Line(bad)).toBe('')
      expect(r8d0578Level(bad)).toBe(0)
      expect(isR8D0578(bad)).toBe(false)
    }
  })

  it('r8d0578Ids 与表键一致', () => {
    expect(r8d0578Ids()).toEqual(Object.keys(R8D0578))
  })

  it('r8d0578Level / isR8D0578 一致', () => {
    for (const key of Object.keys(R8D0578)) expect(r8d0578Level(key)).toBe(r8d0578Of(key)!.level)
    const hit = Object.keys(R8D0578).find((k) => r8d0578Level(k) >= 3)!
    expect(isR8D0578(hit)).toBe(true)
    expect(isR8D0578('nope')).toBe(false)
  })

  it('r8d0578Line 含文字', () => {
    const key = Object.keys(R8D0578)[0]
    expect(r8d0578Line(key)).toContain(r8d0578Of(key)!.text)
  })
})
