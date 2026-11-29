import { describe, it, expect } from 'vitest'
import { R8D0752, r8d0752Of, r8d0752Line, r8d0752Level, isR8D0752, r8d0752Ids } from '../shared/social/npcR8d0752'

describe('NPC 耿直骨', () => {
  it('每人都有耿直骨记录', () => {
    for (const key of Object.keys(R8D0752)) {
      const v = r8d0752Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0752Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0752)[0]
    const v = r8d0752Of(key)!
    v.text = '污染'
    expect(r8d0752Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0752Of(bad)).toBeNull()
      expect(r8d0752Line(bad)).toBe('')
      expect(r8d0752Level(bad)).toBe(0)
      expect(isR8D0752(bad)).toBe(false)
    }
  })

  it('r8d0752Ids 与表键一致', () => {
    expect(r8d0752Ids()).toEqual(Object.keys(R8D0752))
  })

  it('r8d0752Level / isR8D0752 一致', () => {
    for (const key of Object.keys(R8D0752)) expect(r8d0752Level(key)).toBe(r8d0752Of(key)!.level)
    const hit = Object.keys(R8D0752).find((k) => r8d0752Level(k) >= 2)!
    expect(isR8D0752(hit)).toBe(true)
    expect(isR8D0752('nope')).toBe(false)
  })

  it('r8d0752Line 含文字', () => {
    const key = Object.keys(R8D0752)[0]
    expect(r8d0752Line(key)).toContain(r8d0752Of(key)!.text)
  })
})
