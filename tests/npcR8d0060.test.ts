import { describe, it, expect } from 'vitest'
import { R8D0060, r8d0060Of, r8d0060Line, r8d0060Level, isR8D0060, r8d0060Ids } from '../shared/social/npcR8d0060'

describe('NPC 朴实度', () => {
  it('每人都有朴实度记录', () => {
    for (const key of Object.keys(R8D0060)) {
      const v = r8d0060Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0060Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0060)[0]
    const v = r8d0060Of(key)!
    v.text = '污染'
    expect(r8d0060Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0060Of(bad)).toBeNull()
      expect(r8d0060Line(bad)).toBe('')
      expect(r8d0060Level(bad)).toBe(0)
      expect(isR8D0060(bad)).toBe(false)
    }
  })

  it('r8d0060Ids 与表键一致', () => {
    expect(r8d0060Ids()).toEqual(Object.keys(R8D0060))
  })

  it('r8d0060Level / isR8D0060 一致', () => {
    for (const key of Object.keys(R8D0060)) expect(r8d0060Level(key)).toBe(r8d0060Of(key)!.level)
    const hit = Object.keys(R8D0060).find((k) => r8d0060Level(k) >= 5)!
    expect(isR8D0060(hit)).toBe(true)
    expect(isR8D0060('nope')).toBe(false)
  })

  it('r8d0060Line 含文字', () => {
    const key = Object.keys(R8D0060)[0]
    expect(r8d0060Line(key)).toContain(r8d0060Of(key)!.text)
  })
})
