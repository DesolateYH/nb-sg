import { describe, it, expect } from 'vitest'
import { R8D2684, r8d2684Of, r8d2684Line, r8d2684Level, isR8D2684, r8d2684Ids } from '../shared/social/npcR8d2684'

describe('NPC 朴素韧', () => {
  it('每人都有朴素韧记录', () => {
    for (const key of Object.keys(R8D2684)) {
      const v = r8d2684Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2684Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2684)[0]
    const v = r8d2684Of(key)!
    v.text = '污染'
    expect(r8d2684Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2684Of(bad)).toBeNull()
      expect(r8d2684Line(bad)).toBe('')
      expect(r8d2684Level(bad)).toBe(0)
      expect(isR8D2684(bad)).toBe(false)
    }
  })

  it('r8d2684Ids 与表键一致', () => {
    expect(r8d2684Ids()).toEqual(Object.keys(R8D2684))
  })

  it('r8d2684Level / isR8D2684 一致', () => {
    for (const key of Object.keys(R8D2684)) expect(r8d2684Level(key)).toBe(r8d2684Of(key)!.level)
    const hit = Object.keys(R8D2684).find((k) => r8d2684Level(k) >= 4)!
    expect(isR8D2684(hit)).toBe(true)
    expect(isR8D2684('nope')).toBe(false)
  })

  it('r8d2684Line 含文字', () => {
    const key = Object.keys(R8D2684)[0]
    expect(r8d2684Line(key)).toContain(r8d2684Of(key)!.text)
  })
})
