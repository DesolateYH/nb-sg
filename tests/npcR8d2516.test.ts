import { describe, it, expect } from 'vitest'
import { R8D2516, r8d2516Of, r8d2516Line, r8d2516Level, isR8D2516, r8d2516Ids } from '../shared/social/npcR8d2516'

describe('NPC 倔强锐', () => {
  it('每人都有倔强锐记录', () => {
    for (const key of Object.keys(R8D2516)) {
      const v = r8d2516Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2516Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2516)[0]
    const v = r8d2516Of(key)!
    v.text = '污染'
    expect(r8d2516Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2516Of(bad)).toBeNull()
      expect(r8d2516Line(bad)).toBe('')
      expect(r8d2516Level(bad)).toBe(0)
      expect(isR8D2516(bad)).toBe(false)
    }
  })

  it('r8d2516Ids 与表键一致', () => {
    expect(r8d2516Ids()).toEqual(Object.keys(R8D2516))
  })

  it('r8d2516Level / isR8D2516 一致', () => {
    for (const key of Object.keys(R8D2516)) expect(r8d2516Level(key)).toBe(r8d2516Of(key)!.level)
    const hit = Object.keys(R8D2516).find((k) => r8d2516Level(k) >= 1)!
    expect(isR8D2516(hit)).toBe(true)
    expect(isR8D2516('nope')).toBe(false)
  })

  it('r8d2516Line 含文字', () => {
    const key = Object.keys(R8D2516)[0]
    expect(r8d2516Line(key)).toContain(r8d2516Of(key)!.text)
  })
})
