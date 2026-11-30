import { describe, it, expect } from 'vitest'
import { R8D1019, r8d1019Of, r8d1019Line, r8d1019Level, isR8D1019, r8d1019Ids } from '../shared/social/npcR8d1019'

describe('NPC 勤快志', () => {
  it('每人都有勤快志记录', () => {
    for (const key of Object.keys(R8D1019)) {
      const v = r8d1019Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1019Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1019)[0]
    const v = r8d1019Of(key)!
    v.text = '污染'
    expect(r8d1019Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1019Of(bad)).toBeNull()
      expect(r8d1019Line(bad)).toBe('')
      expect(r8d1019Level(bad)).toBe(0)
      expect(isR8D1019(bad)).toBe(false)
    }
  })

  it('r8d1019Ids 与表键一致', () => {
    expect(r8d1019Ids()).toEqual(Object.keys(R8D1019))
  })

  it('r8d1019Level / isR8D1019 一致', () => {
    for (const key of Object.keys(R8D1019)) expect(r8d1019Level(key)).toBe(r8d1019Of(key)!.level)
    const hit = Object.keys(R8D1019).find((k) => r8d1019Level(k) >= 4)!
    expect(isR8D1019(hit)).toBe(true)
    expect(isR8D1019('nope')).toBe(false)
  })

  it('r8d1019Line 含文字', () => {
    const key = Object.keys(R8D1019)[0]
    expect(r8d1019Line(key)).toContain(r8d1019Of(key)!.text)
  })
})
