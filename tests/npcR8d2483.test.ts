import { describe, it, expect } from 'vitest'
import { R8D2483, r8d2483Of, r8d2483Line, r8d2483Level, isR8D2483, r8d2483Ids } from '../shared/social/npcR8d2483'

describe('NPC 勤俭魄', () => {
  it('每人都有勤俭魄记录', () => {
    for (const key of Object.keys(R8D2483)) {
      const v = r8d2483Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2483Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2483)[0]
    const v = r8d2483Of(key)!
    v.text = '污染'
    expect(r8d2483Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2483Of(bad)).toBeNull()
      expect(r8d2483Line(bad)).toBe('')
      expect(r8d2483Level(bad)).toBe(0)
      expect(isR8D2483(bad)).toBe(false)
    }
  })

  it('r8d2483Ids 与表键一致', () => {
    expect(r8d2483Ids()).toEqual(Object.keys(R8D2483))
  })

  it('r8d2483Level / isR8D2483 一致', () => {
    for (const key of Object.keys(R8D2483)) expect(r8d2483Level(key)).toBe(r8d2483Of(key)!.level)
    const hit = Object.keys(R8D2483).find((k) => r8d2483Level(k) >= 3)!
    expect(isR8D2483(hit)).toBe(true)
    expect(isR8D2483('nope')).toBe(false)
  })

  it('r8d2483Line 含文字', () => {
    const key = Object.keys(R8D2483)[0]
    expect(r8d2483Line(key)).toContain(r8d2483Of(key)!.text)
  })
})
