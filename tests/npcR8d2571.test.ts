import { describe, it, expect } from 'vitest'
import { R8D2571, r8d2571Of, r8d2571Line, r8d2571Level, isR8D2571, r8d2571Ids } from '../shared/social/npcR8d2571'

describe('NPC 大胆锐', () => {
  it('每人都有大胆锐记录', () => {
    for (const key of Object.keys(R8D2571)) {
      const v = r8d2571Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2571Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2571)[0]
    const v = r8d2571Of(key)!
    v.text = '污染'
    expect(r8d2571Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2571Of(bad)).toBeNull()
      expect(r8d2571Line(bad)).toBe('')
      expect(r8d2571Level(bad)).toBe(0)
      expect(isR8D2571(bad)).toBe(false)
    }
  })

  it('r8d2571Ids 与表键一致', () => {
    expect(r8d2571Ids()).toEqual(Object.keys(R8D2571))
  })

  it('r8d2571Level / isR8D2571 一致', () => {
    for (const key of Object.keys(R8D2571)) expect(r8d2571Level(key)).toBe(r8d2571Of(key)!.level)
    const hit = Object.keys(R8D2571).find((k) => r8d2571Level(k) >= 1)!
    expect(isR8D2571(hit)).toBe(true)
    expect(isR8D2571('nope')).toBe(false)
  })

  it('r8d2571Line 含文字', () => {
    const key = Object.keys(R8D2571)[0]
    expect(r8d2571Line(key)).toContain(r8d2571Of(key)!.text)
  })
})
