import { describe, it, expect } from 'vitest'
import { R8D0877, r8d0877Of, r8d0877Line, r8d0877Level, isR8D0877, r8d0877Ids } from '../shared/social/npcR8d0877'

describe('NPC 坦率胆', () => {
  it('每人都有坦率胆记录', () => {
    for (const key of Object.keys(R8D0877)) {
      const v = r8d0877Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0877Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0877)[0]
    const v = r8d0877Of(key)!
    v.text = '污染'
    expect(r8d0877Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0877Of(bad)).toBeNull()
      expect(r8d0877Line(bad)).toBe('')
      expect(r8d0877Level(bad)).toBe(0)
      expect(isR8D0877(bad)).toBe(false)
    }
  })

  it('r8d0877Ids 与表键一致', () => {
    expect(r8d0877Ids()).toEqual(Object.keys(R8D0877))
  })

  it('r8d0877Level / isR8D0877 一致', () => {
    for (const key of Object.keys(R8D0877)) expect(r8d0877Level(key)).toBe(r8d0877Of(key)!.level)
    const hit = Object.keys(R8D0877).find((k) => r8d0877Level(k) >= 2)!
    expect(isR8D0877(hit)).toBe(true)
    expect(isR8D0877('nope')).toBe(false)
  })

  it('r8d0877Line 含文字', () => {
    const key = Object.keys(R8D0877)[0]
    expect(r8d0877Line(key)).toContain(r8d0877Of(key)!.text)
  })
})
