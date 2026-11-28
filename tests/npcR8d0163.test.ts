import { describe, it, expect } from 'vitest'
import { R8D0163, r8d0163Of, r8d0163Line, r8d0163Level, isR8D0163, r8d0163Ids } from '../shared/social/npcR8d0163'

describe('NPC 风趣感', () => {
  it('每人都有风趣感记录', () => {
    for (const key of Object.keys(R8D0163)) {
      const v = r8d0163Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0163Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0163)[0]
    const v = r8d0163Of(key)!
    v.text = '污染'
    expect(r8d0163Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0163Of(bad)).toBeNull()
      expect(r8d0163Line(bad)).toBe('')
      expect(r8d0163Level(bad)).toBe(0)
      expect(isR8D0163(bad)).toBe(false)
    }
  })

  it('r8d0163Ids 与表键一致', () => {
    expect(r8d0163Ids()).toEqual(Object.keys(R8D0163))
  })

  it('r8d0163Level / isR8D0163 一致', () => {
    for (const key of Object.keys(R8D0163)) expect(r8d0163Level(key)).toBe(r8d0163Of(key)!.level)
    const hit = Object.keys(R8D0163).find((k) => r8d0163Level(k) >= 3)!
    expect(isR8D0163(hit)).toBe(true)
    expect(isR8D0163('nope')).toBe(false)
  })

  it('r8d0163Line 含文字', () => {
    const key = Object.keys(R8D0163)[0]
    expect(r8d0163Line(key)).toContain(r8d0163Of(key)!.text)
  })
})
