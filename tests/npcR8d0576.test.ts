import { describe, it, expect } from 'vitest'
import { R8D0576, r8d0576Of, r8d0576Line, r8d0576Level, isR8D0576, r8d0576Ids } from '../shared/social/npcR8d0576'

describe('NPC 直率神', () => {
  it('每人都有直率神记录', () => {
    for (const key of Object.keys(R8D0576)) {
      const v = r8d0576Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0576Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0576)[0]
    const v = r8d0576Of(key)!
    v.text = '污染'
    expect(r8d0576Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0576Of(bad)).toBeNull()
      expect(r8d0576Line(bad)).toBe('')
      expect(r8d0576Level(bad)).toBe(0)
      expect(isR8D0576(bad)).toBe(false)
    }
  })

  it('r8d0576Ids 与表键一致', () => {
    expect(r8d0576Ids()).toEqual(Object.keys(R8D0576))
  })

  it('r8d0576Level / isR8D0576 一致', () => {
    for (const key of Object.keys(R8D0576)) expect(r8d0576Level(key)).toBe(r8d0576Of(key)!.level)
    const hit = Object.keys(R8D0576).find((k) => r8d0576Level(k) >= 1)!
    expect(isR8D0576(hit)).toBe(true)
    expect(isR8D0576('nope')).toBe(false)
  })

  it('r8d0576Line 含文字', () => {
    const key = Object.keys(R8D0576)[0]
    expect(r8d0576Line(key)).toContain(r8d0576Of(key)!.text)
  })
})
