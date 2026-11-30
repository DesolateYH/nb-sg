import { describe, it, expect } from 'vitest'
import { R8D1188, r8d1188Of, r8d1188Line, r8d1188Level, isR8D1188, r8d1188Ids } from '../shared/social/npcR8d1188'

describe('NPC 清白情', () => {
  it('每人都有清白情记录', () => {
    for (const key of Object.keys(R8D1188)) {
      const v = r8d1188Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1188Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1188)[0]
    const v = r8d1188Of(key)!
    v.text = '污染'
    expect(r8d1188Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1188Of(bad)).toBeNull()
      expect(r8d1188Line(bad)).toBe('')
      expect(r8d1188Level(bad)).toBe(0)
      expect(isR8D1188(bad)).toBe(false)
    }
  })

  it('r8d1188Ids 与表键一致', () => {
    expect(r8d1188Ids()).toEqual(Object.keys(R8D1188))
  })

  it('r8d1188Level / isR8D1188 一致', () => {
    for (const key of Object.keys(R8D1188)) expect(r8d1188Level(key)).toBe(r8d1188Of(key)!.level)
    const hit = Object.keys(R8D1188).find((k) => r8d1188Level(k) >= 3)!
    expect(isR8D1188(hit)).toBe(true)
    expect(isR8D1188('nope')).toBe(false)
  })

  it('r8d1188Line 含文字', () => {
    const key = Object.keys(R8D1188)[0]
    expect(r8d1188Line(key)).toContain(r8d1188Of(key)!.text)
  })
})
