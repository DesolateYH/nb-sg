import { describe, it, expect } from 'vitest'
import { R8D1674, r8d1674Of, r8d1674Line, r8d1674Level, isR8D1674, r8d1674Ids } from '../shared/social/npcR8d1674'

describe('NPC 粗犷识', () => {
  it('每人都有粗犷识记录', () => {
    for (const key of Object.keys(R8D1674)) {
      const v = r8d1674Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1674Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1674)[0]
    const v = r8d1674Of(key)!
    v.text = '污染'
    expect(r8d1674Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1674Of(bad)).toBeNull()
      expect(r8d1674Line(bad)).toBe('')
      expect(r8d1674Level(bad)).toBe(0)
      expect(isR8D1674(bad)).toBe(false)
    }
  })

  it('r8d1674Ids 与表键一致', () => {
    expect(r8d1674Ids()).toEqual(Object.keys(R8D1674))
  })

  it('r8d1674Level / isR8D1674 一致', () => {
    for (const key of Object.keys(R8D1674)) expect(r8d1674Level(key)).toBe(r8d1674Of(key)!.level)
    const hit = Object.keys(R8D1674).find((k) => r8d1674Level(k) >= 4)!
    expect(isR8D1674(hit)).toBe(true)
    expect(isR8D1674('nope')).toBe(false)
  })

  it('r8d1674Line 含文字', () => {
    const key = Object.keys(R8D1674)[0]
    expect(r8d1674Line(key)).toContain(r8d1674Of(key)!.text)
  })
})
