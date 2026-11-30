import { describe, it, expect } from 'vitest'
import { R8D2019, r8d2019Of, r8d2019Line, r8d2019Level, isR8D2019, r8d2019Ids } from '../shared/social/npcR8d2019'

describe('NPC 勤快风', () => {
  it('每人都有勤快风记录', () => {
    for (const key of Object.keys(R8D2019)) {
      const v = r8d2019Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2019Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2019)[0]
    const v = r8d2019Of(key)!
    v.text = '污染'
    expect(r8d2019Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2019Of(bad)).toBeNull()
      expect(r8d2019Line(bad)).toBe('')
      expect(r8d2019Level(bad)).toBe(0)
      expect(isR8D2019(bad)).toBe(false)
    }
  })

  it('r8d2019Ids 与表键一致', () => {
    expect(r8d2019Ids()).toEqual(Object.keys(R8D2019))
  })

  it('r8d2019Level / isR8D2019 一致', () => {
    for (const key of Object.keys(R8D2019)) expect(r8d2019Level(key)).toBe(r8d2019Of(key)!.level)
    const hit = Object.keys(R8D2019).find((k) => r8d2019Level(k) >= 4)!
    expect(isR8D2019(hit)).toBe(true)
    expect(isR8D2019('nope')).toBe(false)
  })

  it('r8d2019Line 含文字', () => {
    const key = Object.keys(R8D2019)[0]
    expect(r8d2019Line(key)).toContain(r8d2019Of(key)!.text)
  })
})
