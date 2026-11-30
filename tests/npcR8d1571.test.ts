import { describe, it, expect } from 'vitest'
import { R8D1571, r8d1571Of, r8d1571Line, r8d1571Level, isR8D1571, r8d1571Ids } from '../shared/social/npcR8d1571'

describe('NPC 大胆见', () => {
  it('每人都有大胆见记录', () => {
    for (const key of Object.keys(R8D1571)) {
      const v = r8d1571Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1571Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1571)[0]
    const v = r8d1571Of(key)!
    v.text = '污染'
    expect(r8d1571Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1571Of(bad)).toBeNull()
      expect(r8d1571Line(bad)).toBe('')
      expect(r8d1571Level(bad)).toBe(0)
      expect(isR8D1571(bad)).toBe(false)
    }
  })

  it('r8d1571Ids 与表键一致', () => {
    expect(r8d1571Ids()).toEqual(Object.keys(R8D1571))
  })

  it('r8d1571Level / isR8D1571 一致', () => {
    for (const key of Object.keys(R8D1571)) expect(r8d1571Level(key)).toBe(r8d1571Of(key)!.level)
    const hit = Object.keys(R8D1571).find((k) => r8d1571Level(k) >= 1)!
    expect(isR8D1571(hit)).toBe(true)
    expect(isR8D1571('nope')).toBe(false)
  })

  it('r8d1571Line 含文字', () => {
    const key = Object.keys(R8D1571)[0]
    expect(r8d1571Line(key)).toContain(r8d1571Of(key)!.text)
  })
})
