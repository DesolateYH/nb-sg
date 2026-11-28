import { describe, it, expect } from 'vitest'
import { R8D0499, r8d0499Of, r8d0499Line, r8d0499Level, isR8D0499, r8d0499Ids } from '../shared/social/npcR8d0499'

describe('NPC 机智气', () => {
  it('每人都有机智气记录', () => {
    for (const key of Object.keys(R8D0499)) {
      const v = r8d0499Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0499Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0499)[0]
    const v = r8d0499Of(key)!
    v.text = '污染'
    expect(r8d0499Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0499Of(bad)).toBeNull()
      expect(r8d0499Line(bad)).toBe('')
      expect(r8d0499Level(bad)).toBe(0)
      expect(isR8D0499(bad)).toBe(false)
    }
  })

  it('r8d0499Ids 与表键一致', () => {
    expect(r8d0499Ids()).toEqual(Object.keys(R8D0499))
  })

  it('r8d0499Level / isR8D0499 一致', () => {
    for (const key of Object.keys(R8D0499)) expect(r8d0499Level(key)).toBe(r8d0499Of(key)!.level)
    const hit = Object.keys(R8D0499).find((k) => r8d0499Level(k) >= 4)!
    expect(isR8D0499(hit)).toBe(true)
    expect(isR8D0499('nope')).toBe(false)
  })

  it('r8d0499Line 含文字', () => {
    const key = Object.keys(R8D0499)[0]
    expect(r8d0499Line(key)).toContain(r8d0499Of(key)!.text)
  })
})
