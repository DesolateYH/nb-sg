import { describe, it, expect } from 'vitest'
import { R8D2877, r8d2877Of, r8d2877Line, r8d2877Level, isR8D2877, r8d2877Ids } from '../shared/social/npcR8d2877'

describe('NPC 坦率肃', () => {
  it('每人都有坦率肃记录', () => {
    for (const key of Object.keys(R8D2877)) {
      const v = r8d2877Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2877Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2877)[0]
    const v = r8d2877Of(key)!
    v.text = '污染'
    expect(r8d2877Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2877Of(bad)).toBeNull()
      expect(r8d2877Line(bad)).toBe('')
      expect(r8d2877Level(bad)).toBe(0)
      expect(isR8D2877(bad)).toBe(false)
    }
  })

  it('r8d2877Ids 与表键一致', () => {
    expect(r8d2877Ids()).toEqual(Object.keys(R8D2877))
  })

  it('r8d2877Level / isR8D2877 一致', () => {
    for (const key of Object.keys(R8D2877)) expect(r8d2877Level(key)).toBe(r8d2877Of(key)!.level)
    const hit = Object.keys(R8D2877).find((k) => r8d2877Level(k) >= 2)!
    expect(isR8D2877(hit)).toBe(true)
    expect(isR8D2877('nope')).toBe(false)
  })

  it('r8d2877Line 含文字', () => {
    const key = Object.keys(R8D2877)[0]
    expect(r8d2877Line(key)).toContain(r8d2877Of(key)!.text)
  })
})
