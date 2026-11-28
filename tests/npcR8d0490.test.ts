import { describe, it, expect } from 'vitest'
import { R8D0490, r8d0490Of, r8d0490Line, r8d0490Level, isR8D0490, r8d0490Ids } from '../shared/social/npcR8d0490'

describe('NPC 守时气', () => {
  it('每人都有守时气记录', () => {
    for (const key of Object.keys(R8D0490)) {
      const v = r8d0490Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0490Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0490)[0]
    const v = r8d0490Of(key)!
    v.text = '污染'
    expect(r8d0490Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0490Of(bad)).toBeNull()
      expect(r8d0490Line(bad)).toBe('')
      expect(r8d0490Level(bad)).toBe(0)
      expect(isR8D0490(bad)).toBe(false)
    }
  })

  it('r8d0490Ids 与表键一致', () => {
    expect(r8d0490Ids()).toEqual(Object.keys(R8D0490))
  })

  it('r8d0490Level / isR8D0490 一致', () => {
    for (const key of Object.keys(R8D0490)) expect(r8d0490Level(key)).toBe(r8d0490Of(key)!.level)
    const hit = Object.keys(R8D0490).find((k) => r8d0490Level(k) >= 5)!
    expect(isR8D0490(hit)).toBe(true)
    expect(isR8D0490('nope')).toBe(false)
  })

  it('r8d0490Line 含文字', () => {
    const key = Object.keys(R8D0490)[0]
    expect(r8d0490Line(key)).toContain(r8d0490Of(key)!.text)
  })
})
