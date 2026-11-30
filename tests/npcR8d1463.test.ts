import { describe, it, expect } from 'vitest'
import { R8D1463, r8d1463Of, r8d1463Line, r8d1463Level, isR8D1463, r8d1463Ids } from '../shared/social/npcR8d1463'

describe('NPC 风趣思', () => {
  it('每人都有风趣思记录', () => {
    for (const key of Object.keys(R8D1463)) {
      const v = r8d1463Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1463Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1463)[0]
    const v = r8d1463Of(key)!
    v.text = '污染'
    expect(r8d1463Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1463Of(bad)).toBeNull()
      expect(r8d1463Line(bad)).toBe('')
      expect(r8d1463Level(bad)).toBe(0)
      expect(isR8D1463(bad)).toBe(false)
    }
  })

  it('r8d1463Ids 与表键一致', () => {
    expect(r8d1463Ids()).toEqual(Object.keys(R8D1463))
  })

  it('r8d1463Level / isR8D1463 一致', () => {
    for (const key of Object.keys(R8D1463)) expect(r8d1463Level(key)).toBe(r8d1463Of(key)!.level)
    const hit = Object.keys(R8D1463).find((k) => r8d1463Level(k) >= 3)!
    expect(isR8D1463(hit)).toBe(true)
    expect(isR8D1463('nope')).toBe(false)
  })

  it('r8d1463Line 含文字', () => {
    const key = Object.keys(R8D1463)[0]
    expect(r8d1463Line(key)).toContain(r8d1463Of(key)!.text)
  })
})
