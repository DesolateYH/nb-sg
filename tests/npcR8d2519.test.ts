import { describe, it, expect } from 'vitest'
import { R8D2519, r8d2519Of, r8d2519Line, r8d2519Level, isR8D2519, r8d2519Ids } from '../shared/social/npcR8d2519'

describe('NPC 勤快锐', () => {
  it('每人都有勤快锐记录', () => {
    for (const key of Object.keys(R8D2519)) {
      const v = r8d2519Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2519Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2519)[0]
    const v = r8d2519Of(key)!
    v.text = '污染'
    expect(r8d2519Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2519Of(bad)).toBeNull()
      expect(r8d2519Line(bad)).toBe('')
      expect(r8d2519Level(bad)).toBe(0)
      expect(isR8D2519(bad)).toBe(false)
    }
  })

  it('r8d2519Ids 与表键一致', () => {
    expect(r8d2519Ids()).toEqual(Object.keys(R8D2519))
  })

  it('r8d2519Level / isR8D2519 一致', () => {
    for (const key of Object.keys(R8D2519)) expect(r8d2519Level(key)).toBe(r8d2519Of(key)!.level)
    const hit = Object.keys(R8D2519).find((k) => r8d2519Level(k) >= 4)!
    expect(isR8D2519(hit)).toBe(true)
    expect(isR8D2519('nope')).toBe(false)
  })

  it('r8d2519Line 含文字', () => {
    const key = Object.keys(R8D2519)[0]
    expect(r8d2519Line(key)).toContain(r8d2519Of(key)!.text)
  })
})
