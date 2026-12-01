import { describe, it, expect } from 'vitest'
import { R8D2674, r8d2674Of, r8d2674Line, r8d2674Level, isR8D2674, r8d2674Ids } from '../shared/social/npcR8d2674'

describe('NPC 粗犷韧', () => {
  it('每人都有粗犷韧记录', () => {
    for (const key of Object.keys(R8D2674)) {
      const v = r8d2674Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2674Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2674)[0]
    const v = r8d2674Of(key)!
    v.text = '污染'
    expect(r8d2674Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2674Of(bad)).toBeNull()
      expect(r8d2674Line(bad)).toBe('')
      expect(r8d2674Level(bad)).toBe(0)
      expect(isR8D2674(bad)).toBe(false)
    }
  })

  it('r8d2674Ids 与表键一致', () => {
    expect(r8d2674Ids()).toEqual(Object.keys(R8D2674))
  })

  it('r8d2674Level / isR8D2674 一致', () => {
    for (const key of Object.keys(R8D2674)) expect(r8d2674Level(key)).toBe(r8d2674Of(key)!.level)
    const hit = Object.keys(R8D2674).find((k) => r8d2674Level(k) >= 4)!
    expect(isR8D2674(hit)).toBe(true)
    expect(isR8D2674('nope')).toBe(false)
  })

  it('r8d2674Line 含文字', () => {
    const key = Object.keys(R8D2674)[0]
    expect(r8d2674Line(key)).toContain(r8d2674Of(key)!.text)
  })
})
