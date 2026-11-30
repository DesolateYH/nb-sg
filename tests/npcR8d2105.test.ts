import { describe, it, expect } from 'vitest'
import { R8D2105, r8d2105Of, r8d2105Line, r8d2105Level, isR8D2105, r8d2105Ids } from '../shared/social/npcR8d2105'

describe('NPC 敏锐姿', () => {
  it('每人都有敏锐姿记录', () => {
    for (const key of Object.keys(R8D2105)) {
      const v = r8d2105Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2105Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2105)[0]
    const v = r8d2105Of(key)!
    v.text = '污染'
    expect(r8d2105Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2105Of(bad)).toBeNull()
      expect(r8d2105Line(bad)).toBe('')
      expect(r8d2105Level(bad)).toBe(0)
      expect(isR8D2105(bad)).toBe(false)
    }
  })

  it('r8d2105Ids 与表键一致', () => {
    expect(r8d2105Ids()).toEqual(Object.keys(R8D2105))
  })

  it('r8d2105Level / isR8D2105 一致', () => {
    for (const key of Object.keys(R8D2105)) expect(r8d2105Level(key)).toBe(r8d2105Of(key)!.level)
    const hit = Object.keys(R8D2105).find((k) => r8d2105Level(k) >= 5)!
    expect(isR8D2105(hit)).toBe(true)
    expect(isR8D2105('nope')).toBe(false)
  })

  it('r8d2105Line 含文字', () => {
    const key = Object.keys(R8D2105)[0]
    expect(r8d2105Line(key)).toContain(r8d2105Of(key)!.text)
  })
})
