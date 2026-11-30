import { describe, it, expect } from 'vitest'
import { R8D1684, r8d1684Of, r8d1684Line, r8d1684Level, isR8D1684, r8d1684Ids } from '../shared/social/npcR8d1684'

describe('NPC 朴素识', () => {
  it('每人都有朴素识记录', () => {
    for (const key of Object.keys(R8D1684)) {
      const v = r8d1684Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1684Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1684)[0]
    const v = r8d1684Of(key)!
    v.text = '污染'
    expect(r8d1684Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1684Of(bad)).toBeNull()
      expect(r8d1684Line(bad)).toBe('')
      expect(r8d1684Level(bad)).toBe(0)
      expect(isR8D1684(bad)).toBe(false)
    }
  })

  it('r8d1684Ids 与表键一致', () => {
    expect(r8d1684Ids()).toEqual(Object.keys(R8D1684))
  })

  it('r8d1684Level / isR8D1684 一致', () => {
    for (const key of Object.keys(R8D1684)) expect(r8d1684Level(key)).toBe(r8d1684Of(key)!.level)
    const hit = Object.keys(R8D1684).find((k) => r8d1684Level(k) >= 4)!
    expect(isR8D1684(hit)).toBe(true)
    expect(isR8D1684('nope')).toBe(false)
  })

  it('r8d1684Line 含文字', () => {
    const key = Object.keys(R8D1684)[0]
    expect(r8d1684Line(key)).toContain(r8d1684Of(key)!.text)
  })
})
