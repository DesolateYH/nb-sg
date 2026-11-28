import { describe, it, expect } from 'vitest'
import { R8D0105, r8d0105Of, r8d0105Line, r8d0105Level, isR8D0105, r8d0105Ids } from '../shared/social/npcR8d0105'

describe('NPC 敏锐感', () => {
  it('每人都有敏锐感记录', () => {
    for (const key of Object.keys(R8D0105)) {
      const v = r8d0105Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0105Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0105)[0]
    const v = r8d0105Of(key)!
    v.text = '污染'
    expect(r8d0105Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0105Of(bad)).toBeNull()
      expect(r8d0105Line(bad)).toBe('')
      expect(r8d0105Level(bad)).toBe(0)
      expect(isR8D0105(bad)).toBe(false)
    }
  })

  it('r8d0105Ids 与表键一致', () => {
    expect(r8d0105Ids()).toEqual(Object.keys(R8D0105))
  })

  it('r8d0105Level / isR8D0105 一致', () => {
    for (const key of Object.keys(R8D0105)) expect(r8d0105Level(key)).toBe(r8d0105Of(key)!.level)
    const hit = Object.keys(R8D0105).find((k) => r8d0105Level(k) >= 5)!
    expect(isR8D0105(hit)).toBe(true)
    expect(isR8D0105('nope')).toBe(false)
  })

  it('r8d0105Line 含文字', () => {
    const key = Object.keys(R8D0105)[0]
    expect(r8d0105Line(key)).toContain(r8d0105Of(key)!.text)
  })
})
