import { describe, it, expect } from 'vitest'
import { R8D0523, r8d0523Of, r8d0523Line, r8d0523Level, isR8D0523, r8d0523Ids } from '../shared/social/npcR8d0523'

describe('NPC 细致神', () => {
  it('每人都有细致神记录', () => {
    for (const key of Object.keys(R8D0523)) {
      const v = r8d0523Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0523Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0523)[0]
    const v = r8d0523Of(key)!
    v.text = '污染'
    expect(r8d0523Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0523Of(bad)).toBeNull()
      expect(r8d0523Line(bad)).toBe('')
      expect(r8d0523Level(bad)).toBe(0)
      expect(isR8D0523(bad)).toBe(false)
    }
  })

  it('r8d0523Ids 与表键一致', () => {
    expect(r8d0523Ids()).toEqual(Object.keys(R8D0523))
  })

  it('r8d0523Level / isR8D0523 一致', () => {
    for (const key of Object.keys(R8D0523)) expect(r8d0523Level(key)).toBe(r8d0523Of(key)!.level)
    const hit = Object.keys(R8D0523).find((k) => r8d0523Level(k) >= 3)!
    expect(isR8D0523(hit)).toBe(true)
    expect(isR8D0523('nope')).toBe(false)
  })

  it('r8d0523Line 含文字', () => {
    const key = Object.keys(R8D0523)[0]
    expect(r8d0523Line(key)).toContain(r8d0523Of(key)!.text)
  })
})
