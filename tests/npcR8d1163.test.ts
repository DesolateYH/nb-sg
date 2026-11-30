import { describe, it, expect } from 'vitest'
import { R8D1163, r8d1163Of, r8d1163Line, r8d1163Level, isR8D1163, r8d1163Ids } from '../shared/social/npcR8d1163'

describe('NPC 风趣情', () => {
  it('每人都有风趣情记录', () => {
    for (const key of Object.keys(R8D1163)) {
      const v = r8d1163Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1163Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1163)[0]
    const v = r8d1163Of(key)!
    v.text = '污染'
    expect(r8d1163Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1163Of(bad)).toBeNull()
      expect(r8d1163Line(bad)).toBe('')
      expect(r8d1163Level(bad)).toBe(0)
      expect(isR8D1163(bad)).toBe(false)
    }
  })

  it('r8d1163Ids 与表键一致', () => {
    expect(r8d1163Ids()).toEqual(Object.keys(R8D1163))
  })

  it('r8d1163Level / isR8D1163 一致', () => {
    for (const key of Object.keys(R8D1163)) expect(r8d1163Level(key)).toBe(r8d1163Of(key)!.level)
    const hit = Object.keys(R8D1163).find((k) => r8d1163Level(k) >= 3)!
    expect(isR8D1163(hit)).toBe(true)
    expect(isR8D1163('nope')).toBe(false)
  })

  it('r8d1163Line 含文字', () => {
    const key = Object.keys(R8D1163)[0]
    expect(r8d1163Line(key)).toContain(r8d1163Of(key)!.text)
  })
})
