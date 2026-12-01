import { describe, it, expect } from 'vitest'
import { R8D2686, r8d2686Of, r8d2686Line, r8d2686Level, isR8D2686, r8d2686Ids } from '../shared/social/npcR8d2686'

describe('NPC 节约韧', () => {
  it('每人都有节约韧记录', () => {
    for (const key of Object.keys(R8D2686)) {
      const v = r8d2686Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2686Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2686)[0]
    const v = r8d2686Of(key)!
    v.text = '污染'
    expect(r8d2686Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2686Of(bad)).toBeNull()
      expect(r8d2686Line(bad)).toBe('')
      expect(r8d2686Level(bad)).toBe(0)
      expect(isR8D2686(bad)).toBe(false)
    }
  })

  it('r8d2686Ids 与表键一致', () => {
    expect(r8d2686Ids()).toEqual(Object.keys(R8D2686))
  })

  it('r8d2686Level / isR8D2686 一致', () => {
    for (const key of Object.keys(R8D2686)) expect(r8d2686Level(key)).toBe(r8d2686Of(key)!.level)
    const hit = Object.keys(R8D2686).find((k) => r8d2686Level(k) >= 1)!
    expect(isR8D2686(hit)).toBe(true)
    expect(isR8D2686('nope')).toBe(false)
  })

  it('r8d2686Line 含文字', () => {
    const key = Object.keys(R8D2686)[0]
    expect(r8d2686Line(key)).toContain(r8d2686Of(key)!.text)
  })
})
