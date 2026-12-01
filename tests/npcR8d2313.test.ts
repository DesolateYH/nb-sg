import { describe, it, expect } from 'vitest'
import { R8D2313, r8d2313Of, r8d2313Line, r8d2313Level, isR8D2313, r8d2313Ids } from '../shared/social/npcR8d2313'

describe('NPC 果断魂', () => {
  it('每人都有果断魂记录', () => {
    for (const key of Object.keys(R8D2313)) {
      const v = r8d2313Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2313Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2313)[0]
    const v = r8d2313Of(key)!
    v.text = '污染'
    expect(r8d2313Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2313Of(bad)).toBeNull()
      expect(r8d2313Line(bad)).toBe('')
      expect(r8d2313Level(bad)).toBe(0)
      expect(isR8D2313(bad)).toBe(false)
    }
  })

  it('r8d2313Ids 与表键一致', () => {
    expect(r8d2313Ids()).toEqual(Object.keys(R8D2313))
  })

  it('r8d2313Level / isR8D2313 一致', () => {
    for (const key of Object.keys(R8D2313)) expect(r8d2313Level(key)).toBe(r8d2313Of(key)!.level)
    const hit = Object.keys(R8D2313).find((k) => r8d2313Level(k) >= 3)!
    expect(isR8D2313(hit)).toBe(true)
    expect(isR8D2313('nope')).toBe(false)
  })

  it('r8d2313Line 含文字', () => {
    const key = Object.keys(R8D2313)[0]
    expect(r8d2313Line(key)).toContain(r8d2313Of(key)!.text)
  })
})
