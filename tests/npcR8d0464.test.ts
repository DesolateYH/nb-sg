import { describe, it, expect } from 'vitest'
import { R8D0464, r8d0464Of, r8d0464Line, r8d0464Level, isR8D0464, r8d0464Ids } from '../shared/social/npcR8d0464'

describe('NPC 滑稽气', () => {
  it('每人都有滑稽气记录', () => {
    for (const key of Object.keys(R8D0464)) {
      const v = r8d0464Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0464Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0464)[0]
    const v = r8d0464Of(key)!
    v.text = '污染'
    expect(r8d0464Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0464Of(bad)).toBeNull()
      expect(r8d0464Line(bad)).toBe('')
      expect(r8d0464Level(bad)).toBe(0)
      expect(isR8D0464(bad)).toBe(false)
    }
  })

  it('r8d0464Ids 与表键一致', () => {
    expect(r8d0464Ids()).toEqual(Object.keys(R8D0464))
  })

  it('r8d0464Level / isR8D0464 一致', () => {
    for (const key of Object.keys(R8D0464)) expect(r8d0464Level(key)).toBe(r8d0464Of(key)!.level)
    const hit = Object.keys(R8D0464).find((k) => r8d0464Level(k) >= 4)!
    expect(isR8D0464(hit)).toBe(true)
    expect(isR8D0464('nope')).toBe(false)
  })

  it('r8d0464Line 含文字', () => {
    const key = Object.keys(R8D0464)[0]
    expect(r8d0464Line(key)).toContain(r8d0464Of(key)!.text)
  })
})
