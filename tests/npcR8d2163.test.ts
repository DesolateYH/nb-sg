import { describe, it, expect } from 'vitest'
import { R8D2163, r8d2163Of, r8d2163Line, r8d2163Level, isR8D2163, r8d2163Ids } from '../shared/social/npcR8d2163'

describe('NPC 风趣姿', () => {
  it('每人都有风趣姿记录', () => {
    for (const key of Object.keys(R8D2163)) {
      const v = r8d2163Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2163Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2163)[0]
    const v = r8d2163Of(key)!
    v.text = '污染'
    expect(r8d2163Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2163Of(bad)).toBeNull()
      expect(r8d2163Line(bad)).toBe('')
      expect(r8d2163Level(bad)).toBe(0)
      expect(isR8D2163(bad)).toBe(false)
    }
  })

  it('r8d2163Ids 与表键一致', () => {
    expect(r8d2163Ids()).toEqual(Object.keys(R8D2163))
  })

  it('r8d2163Level / isR8D2163 一致', () => {
    for (const key of Object.keys(R8D2163)) expect(r8d2163Level(key)).toBe(r8d2163Of(key)!.level)
    const hit = Object.keys(R8D2163).find((k) => r8d2163Level(k) >= 3)!
    expect(isR8D2163(hit)).toBe(true)
    expect(isR8D2163('nope')).toBe(false)
  })

  it('r8d2163Line 含文字', () => {
    const key = Object.keys(R8D2163)[0]
    expect(r8d2163Line(key)).toContain(r8d2163Of(key)!.text)
  })
})
