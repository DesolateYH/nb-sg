import { describe, it, expect } from 'vitest'
import { R8D1060, r8d1060Of, r8d1060Line, r8d1060Level, isR8D1060, r8d1060Ids } from '../shared/social/npcR8d1060'

describe('NPC 朴实志', () => {
  it('每人都有朴实志记录', () => {
    for (const key of Object.keys(R8D1060)) {
      const v = r8d1060Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1060Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1060)[0]
    const v = r8d1060Of(key)!
    v.text = '污染'
    expect(r8d1060Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1060Of(bad)).toBeNull()
      expect(r8d1060Line(bad)).toBe('')
      expect(r8d1060Level(bad)).toBe(0)
      expect(isR8D1060(bad)).toBe(false)
    }
  })

  it('r8d1060Ids 与表键一致', () => {
    expect(r8d1060Ids()).toEqual(Object.keys(R8D1060))
  })

  it('r8d1060Level / isR8D1060 一致', () => {
    for (const key of Object.keys(R8D1060)) expect(r8d1060Level(key)).toBe(r8d1060Of(key)!.level)
    const hit = Object.keys(R8D1060).find((k) => r8d1060Level(k) >= 5)!
    expect(isR8D1060(hit)).toBe(true)
    expect(isR8D1060('nope')).toBe(false)
  })

  it('r8d1060Line 含文字', () => {
    const key = Object.keys(R8D1060)[0]
    expect(r8d1060Line(key)).toContain(r8d1060Of(key)!.text)
  })
})
