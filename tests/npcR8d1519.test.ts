import { describe, it, expect } from 'vitest'
import { R8D1519, r8d1519Of, r8d1519Line, r8d1519Level, isR8D1519, r8d1519Ids } from '../shared/social/npcR8d1519'

describe('NPC 勤快见', () => {
  it('每人都有勤快见记录', () => {
    for (const key of Object.keys(R8D1519)) {
      const v = r8d1519Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1519Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1519)[0]
    const v = r8d1519Of(key)!
    v.text = '污染'
    expect(r8d1519Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1519Of(bad)).toBeNull()
      expect(r8d1519Line(bad)).toBe('')
      expect(r8d1519Level(bad)).toBe(0)
      expect(isR8D1519(bad)).toBe(false)
    }
  })

  it('r8d1519Ids 与表键一致', () => {
    expect(r8d1519Ids()).toEqual(Object.keys(R8D1519))
  })

  it('r8d1519Level / isR8D1519 一致', () => {
    for (const key of Object.keys(R8D1519)) expect(r8d1519Level(key)).toBe(r8d1519Of(key)!.level)
    const hit = Object.keys(R8D1519).find((k) => r8d1519Level(k) >= 4)!
    expect(isR8D1519(hit)).toBe(true)
    expect(isR8D1519('nope')).toBe(false)
  })

  it('r8d1519Line 含文字', () => {
    const key = Object.keys(R8D1519)[0]
    expect(r8d1519Line(key)).toContain(r8d1519Of(key)!.text)
  })
})
