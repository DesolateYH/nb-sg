import { describe, it, expect } from 'vitest'
import { R8D2463, r8d2463Of, r8d2463Line, r8d2463Level, isR8D2463, r8d2463Ids } from '../shared/social/npcR8d2463'

describe('NPC 风趣魄', () => {
  it('每人都有风趣魄记录', () => {
    for (const key of Object.keys(R8D2463)) {
      const v = r8d2463Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2463Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2463)[0]
    const v = r8d2463Of(key)!
    v.text = '污染'
    expect(r8d2463Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2463Of(bad)).toBeNull()
      expect(r8d2463Line(bad)).toBe('')
      expect(r8d2463Level(bad)).toBe(0)
      expect(isR8D2463(bad)).toBe(false)
    }
  })

  it('r8d2463Ids 与表键一致', () => {
    expect(r8d2463Ids()).toEqual(Object.keys(R8D2463))
  })

  it('r8d2463Level / isR8D2463 一致', () => {
    for (const key of Object.keys(R8D2463)) expect(r8d2463Level(key)).toBe(r8d2463Of(key)!.level)
    const hit = Object.keys(R8D2463).find((k) => r8d2463Level(k) >= 3)!
    expect(isR8D2463(hit)).toBe(true)
    expect(isR8D2463('nope')).toBe(false)
  })

  it('r8d2463Line 含文字', () => {
    const key = Object.keys(R8D2463)[0]
    expect(r8d2463Line(key)).toContain(r8d2463Of(key)!.text)
  })
})
