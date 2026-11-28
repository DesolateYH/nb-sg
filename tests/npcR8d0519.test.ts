import { describe, it, expect } from 'vitest'
import { R8D0519, r8d0519Of, r8d0519Line, r8d0519Level, isR8D0519, r8d0519Ids } from '../shared/social/npcR8d0519'

describe('NPC 勤快神', () => {
  it('每人都有勤快神记录', () => {
    for (const key of Object.keys(R8D0519)) {
      const v = r8d0519Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0519Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0519)[0]
    const v = r8d0519Of(key)!
    v.text = '污染'
    expect(r8d0519Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0519Of(bad)).toBeNull()
      expect(r8d0519Line(bad)).toBe('')
      expect(r8d0519Level(bad)).toBe(0)
      expect(isR8D0519(bad)).toBe(false)
    }
  })

  it('r8d0519Ids 与表键一致', () => {
    expect(r8d0519Ids()).toEqual(Object.keys(R8D0519))
  })

  it('r8d0519Level / isR8D0519 一致', () => {
    for (const key of Object.keys(R8D0519)) expect(r8d0519Level(key)).toBe(r8d0519Of(key)!.level)
    const hit = Object.keys(R8D0519).find((k) => r8d0519Level(k) >= 4)!
    expect(isR8D0519(hit)).toBe(true)
    expect(isR8D0519('nope')).toBe(false)
  })

  it('r8d0519Line 含文字', () => {
    const key = Object.keys(R8D0519)[0]
    expect(r8d0519Line(key)).toContain(r8d0519Of(key)!.text)
  })
})
