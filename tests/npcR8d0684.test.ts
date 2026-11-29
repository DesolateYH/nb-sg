import { describe, it, expect } from 'vitest'
import { R8D0684, r8d0684Of, r8d0684Line, r8d0684Level, isR8D0684, r8d0684Ids } from '../shared/social/npcR8d0684'

describe('NPC 朴素韵', () => {
  it('每人都有朴素韵记录', () => {
    for (const key of Object.keys(R8D0684)) {
      const v = r8d0684Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0684Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0684)[0]
    const v = r8d0684Of(key)!
    v.text = '污染'
    expect(r8d0684Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0684Of(bad)).toBeNull()
      expect(r8d0684Line(bad)).toBe('')
      expect(r8d0684Level(bad)).toBe(0)
      expect(isR8D0684(bad)).toBe(false)
    }
  })

  it('r8d0684Ids 与表键一致', () => {
    expect(r8d0684Ids()).toEqual(Object.keys(R8D0684))
  })

  it('r8d0684Level / isR8D0684 一致', () => {
    for (const key of Object.keys(R8D0684)) expect(r8d0684Level(key)).toBe(r8d0684Of(key)!.level)
    const hit = Object.keys(R8D0684).find((k) => r8d0684Level(k) >= 4)!
    expect(isR8D0684(hit)).toBe(true)
    expect(isR8D0684('nope')).toBe(false)
  })

  it('r8d0684Line 含文字', () => {
    const key = Object.keys(R8D0684)[0]
    expect(r8d0684Line(key)).toContain(r8d0684Of(key)!.text)
  })
})
