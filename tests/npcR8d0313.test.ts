import { describe, it, expect } from 'vitest'
import { R8D0313, r8d0313Of, r8d0313Line, r8d0313Level, isR8D0313, r8d0313Ids } from '../shared/social/npcR8d0313'

describe('NPC 果断心', () => {
  it('每人都有果断心记录', () => {
    for (const key of Object.keys(R8D0313)) {
      const v = r8d0313Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0313Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0313)[0]
    const v = r8d0313Of(key)!
    v.text = '污染'
    expect(r8d0313Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0313Of(bad)).toBeNull()
      expect(r8d0313Line(bad)).toBe('')
      expect(r8d0313Level(bad)).toBe(0)
      expect(isR8D0313(bad)).toBe(false)
    }
  })

  it('r8d0313Ids 与表键一致', () => {
    expect(r8d0313Ids()).toEqual(Object.keys(R8D0313))
  })

  it('r8d0313Level / isR8D0313 一致', () => {
    for (const key of Object.keys(R8D0313)) expect(r8d0313Level(key)).toBe(r8d0313Of(key)!.level)
    const hit = Object.keys(R8D0313).find((k) => r8d0313Level(k) >= 3)!
    expect(isR8D0313(hit)).toBe(true)
    expect(isR8D0313('nope')).toBe(false)
  })

  it('r8d0313Line 含文字', () => {
    const key = Object.keys(R8D0313)[0]
    expect(r8d0313Line(key)).toContain(r8d0313Of(key)!.text)
  })
})
