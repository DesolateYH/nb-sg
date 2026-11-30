import { describe, it, expect } from 'vitest'
import { R8D1313, r8d1313Of, r8d1313Line, r8d1313Level, isR8D1313, r8d1313Ids } from '../shared/social/npcR8d1313'

describe('NPC 果断念', () => {
  it('每人都有果断念记录', () => {
    for (const key of Object.keys(R8D1313)) {
      const v = r8d1313Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1313Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1313)[0]
    const v = r8d1313Of(key)!
    v.text = '污染'
    expect(r8d1313Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1313Of(bad)).toBeNull()
      expect(r8d1313Line(bad)).toBe('')
      expect(r8d1313Level(bad)).toBe(0)
      expect(isR8D1313(bad)).toBe(false)
    }
  })

  it('r8d1313Ids 与表键一致', () => {
    expect(r8d1313Ids()).toEqual(Object.keys(R8D1313))
  })

  it('r8d1313Level / isR8D1313 一致', () => {
    for (const key of Object.keys(R8D1313)) expect(r8d1313Level(key)).toBe(r8d1313Of(key)!.level)
    const hit = Object.keys(R8D1313).find((k) => r8d1313Level(k) >= 3)!
    expect(isR8D1313(hit)).toBe(true)
    expect(isR8D1313('nope')).toBe(false)
  })

  it('r8d1313Line 含文字', () => {
    const key = Object.keys(R8D1313)[0]
    expect(r8d1313Line(key)).toContain(r8d1313Of(key)!.text)
  })
})
