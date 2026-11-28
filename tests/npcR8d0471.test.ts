import { describe, it, expect } from 'vitest'
import { R8D0471, r8d0471Of, r8d0471Line, r8d0471Level, isR8D0471, r8d0471Ids } from '../shared/social/npcR8d0471'

describe('NPC 大胆气', () => {
  it('每人都有大胆气记录', () => {
    for (const key of Object.keys(R8D0471)) {
      const v = r8d0471Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0471Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0471)[0]
    const v = r8d0471Of(key)!
    v.text = '污染'
    expect(r8d0471Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0471Of(bad)).toBeNull()
      expect(r8d0471Line(bad)).toBe('')
      expect(r8d0471Level(bad)).toBe(0)
      expect(isR8D0471(bad)).toBe(false)
    }
  })

  it('r8d0471Ids 与表键一致', () => {
    expect(r8d0471Ids()).toEqual(Object.keys(R8D0471))
  })

  it('r8d0471Level / isR8D0471 一致', () => {
    for (const key of Object.keys(R8D0471)) expect(r8d0471Level(key)).toBe(r8d0471Of(key)!.level)
    const hit = Object.keys(R8D0471).find((k) => r8d0471Level(k) >= 1)!
    expect(isR8D0471(hit)).toBe(true)
    expect(isR8D0471('nope')).toBe(false)
  })

  it('r8d0471Line 含文字', () => {
    const key = Object.keys(R8D0471)[0]
    expect(r8d0471Line(key)).toContain(r8d0471Of(key)!.text)
  })
})
