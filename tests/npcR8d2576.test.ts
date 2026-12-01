import { describe, it, expect } from 'vitest'
import { R8D2576, r8d2576Of, r8d2576Line, r8d2576Level, isR8D2576, r8d2576Ids } from '../shared/social/npcR8d2576'

describe('NPC 直率锐', () => {
  it('每人都有直率锐记录', () => {
    for (const key of Object.keys(R8D2576)) {
      const v = r8d2576Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2576Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2576)[0]
    const v = r8d2576Of(key)!
    v.text = '污染'
    expect(r8d2576Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2576Of(bad)).toBeNull()
      expect(r8d2576Line(bad)).toBe('')
      expect(r8d2576Level(bad)).toBe(0)
      expect(isR8D2576(bad)).toBe(false)
    }
  })

  it('r8d2576Ids 与表键一致', () => {
    expect(r8d2576Ids()).toEqual(Object.keys(R8D2576))
  })

  it('r8d2576Level / isR8D2576 一致', () => {
    for (const key of Object.keys(R8D2576)) expect(r8d2576Level(key)).toBe(r8d2576Of(key)!.level)
    const hit = Object.keys(R8D2576).find((k) => r8d2576Level(k) >= 1)!
    expect(isR8D2576(hit)).toBe(true)
    expect(isR8D2576('nope')).toBe(false)
  })

  it('r8d2576Line 含文字', () => {
    const key = Object.keys(R8D2576)[0]
    expect(r8d2576Line(key)).toContain(r8d2576Of(key)!.text)
  })
})
