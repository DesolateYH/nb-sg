import { describe, it, expect } from 'vitest'
import { R8D1686, r8d1686Of, r8d1686Line, r8d1686Level, isR8D1686, r8d1686Ids } from '../shared/social/npcR8d1686'

describe('NPC 节约识', () => {
  it('每人都有节约识记录', () => {
    for (const key of Object.keys(R8D1686)) {
      const v = r8d1686Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1686Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1686)[0]
    const v = r8d1686Of(key)!
    v.text = '污染'
    expect(r8d1686Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1686Of(bad)).toBeNull()
      expect(r8d1686Line(bad)).toBe('')
      expect(r8d1686Level(bad)).toBe(0)
      expect(isR8D1686(bad)).toBe(false)
    }
  })

  it('r8d1686Ids 与表键一致', () => {
    expect(r8d1686Ids()).toEqual(Object.keys(R8D1686))
  })

  it('r8d1686Level / isR8D1686 一致', () => {
    for (const key of Object.keys(R8D1686)) expect(r8d1686Level(key)).toBe(r8d1686Of(key)!.level)
    const hit = Object.keys(R8D1686).find((k) => r8d1686Level(k) >= 1)!
    expect(isR8D1686(hit)).toBe(true)
    expect(isR8D1686('nope')).toBe(false)
  })

  it('r8d1686Line 含文字', () => {
    const key = Object.keys(R8D1686)[0]
    expect(r8d1686Line(key)).toContain(r8d1686Of(key)!.text)
  })
})
