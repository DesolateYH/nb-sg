import { describe, it, expect } from 'vitest'
import { R8D1105, r8d1105Of, r8d1105Line, r8d1105Level, isR8D1105, r8d1105Ids } from '../shared/social/npcR8d1105'

describe('NPC 敏锐情', () => {
  it('每人都有敏锐情记录', () => {
    for (const key of Object.keys(R8D1105)) {
      const v = r8d1105Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1105Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1105)[0]
    const v = r8d1105Of(key)!
    v.text = '污染'
    expect(r8d1105Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1105Of(bad)).toBeNull()
      expect(r8d1105Line(bad)).toBe('')
      expect(r8d1105Level(bad)).toBe(0)
      expect(isR8D1105(bad)).toBe(false)
    }
  })

  it('r8d1105Ids 与表键一致', () => {
    expect(r8d1105Ids()).toEqual(Object.keys(R8D1105))
  })

  it('r8d1105Level / isR8D1105 一致', () => {
    for (const key of Object.keys(R8D1105)) expect(r8d1105Level(key)).toBe(r8d1105Of(key)!.level)
    const hit = Object.keys(R8D1105).find((k) => r8d1105Level(k) >= 5)!
    expect(isR8D1105(hit)).toBe(true)
    expect(isR8D1105('nope')).toBe(false)
  })

  it('r8d1105Line 含文字', () => {
    const key = Object.keys(R8D1105)[0]
    expect(r8d1105Line(key)).toContain(r8d1105Of(key)!.text)
  })
})
