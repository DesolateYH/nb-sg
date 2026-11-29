import { describe, it, expect } from 'vitest'
import { R8D0674, r8d0674Of, r8d0674Line, r8d0674Level, isR8D0674, r8d0674Ids } from '../shared/social/npcR8d0674'

describe('NPC 粗犷韵', () => {
  it('每人都有粗犷韵记录', () => {
    for (const key of Object.keys(R8D0674)) {
      const v = r8d0674Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0674Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0674)[0]
    const v = r8d0674Of(key)!
    v.text = '污染'
    expect(r8d0674Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0674Of(bad)).toBeNull()
      expect(r8d0674Line(bad)).toBe('')
      expect(r8d0674Level(bad)).toBe(0)
      expect(isR8D0674(bad)).toBe(false)
    }
  })

  it('r8d0674Ids 与表键一致', () => {
    expect(r8d0674Ids()).toEqual(Object.keys(R8D0674))
  })

  it('r8d0674Level / isR8D0674 一致', () => {
    for (const key of Object.keys(R8D0674)) expect(r8d0674Level(key)).toBe(r8d0674Of(key)!.level)
    const hit = Object.keys(R8D0674).find((k) => r8d0674Level(k) >= 4)!
    expect(isR8D0674(hit)).toBe(true)
    expect(isR8D0674('nope')).toBe(false)
  })

  it('r8d0674Line 含文字', () => {
    const key = Object.keys(R8D0674)[0]
    expect(r8d0674Line(key)).toContain(r8d0674Of(key)!.text)
  })
})
