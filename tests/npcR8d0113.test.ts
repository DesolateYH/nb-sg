import { describe, it, expect } from 'vitest'
import { R8D0113, r8d0113Of, r8d0113Line, r8d0113Level, isR8D0113, r8d0113Ids } from '../shared/social/npcR8d0113'

describe('NPC 果断感', () => {
  it('每人都有果断感记录', () => {
    for (const key of Object.keys(R8D0113)) {
      const v = r8d0113Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0113Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0113)[0]
    const v = r8d0113Of(key)!
    v.text = '污染'
    expect(r8d0113Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0113Of(bad)).toBeNull()
      expect(r8d0113Line(bad)).toBe('')
      expect(r8d0113Level(bad)).toBe(0)
      expect(isR8D0113(bad)).toBe(false)
    }
  })

  it('r8d0113Ids 与表键一致', () => {
    expect(r8d0113Ids()).toEqual(Object.keys(R8D0113))
  })

  it('r8d0113Level / isR8D0113 一致', () => {
    for (const key of Object.keys(R8D0113)) expect(r8d0113Level(key)).toBe(r8d0113Of(key)!.level)
    const hit = Object.keys(R8D0113).find((k) => r8d0113Level(k) >= 3)!
    expect(isR8D0113(hit)).toBe(true)
    expect(isR8D0113('nope')).toBe(false)
  })

  it('r8d0113Line 含文字', () => {
    const key = Object.keys(R8D0113)[0]
    expect(r8d0113Line(key)).toContain(r8d0113Of(key)!.text)
  })
})
