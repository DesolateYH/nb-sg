import { describe, it, expect } from 'vitest'
import { R8D0326, r8d0326Of, r8d0326Line, r8d0326Level, isR8D0326, r8d0326Ids } from '../shared/social/npcR8d0326'

describe('NPC 踏实心', () => {
  it('每人都有踏实心记录', () => {
    for (const key of Object.keys(R8D0326)) {
      const v = r8d0326Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0326Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0326)[0]
    const v = r8d0326Of(key)!
    v.text = '污染'
    expect(r8d0326Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0326Of(bad)).toBeNull()
      expect(r8d0326Line(bad)).toBe('')
      expect(r8d0326Level(bad)).toBe(0)
      expect(isR8D0326(bad)).toBe(false)
    }
  })

  it('r8d0326Ids 与表键一致', () => {
    expect(r8d0326Ids()).toEqual(Object.keys(R8D0326))
  })

  it('r8d0326Level / isR8D0326 一致', () => {
    for (const key of Object.keys(R8D0326)) expect(r8d0326Level(key)).toBe(r8d0326Of(key)!.level)
    const hit = Object.keys(R8D0326).find((k) => r8d0326Level(k) >= 1)!
    expect(isR8D0326(hit)).toBe(true)
    expect(isR8D0326('nope')).toBe(false)
  })

  it('r8d0326Line 含文字', () => {
    const key = Object.keys(R8D0326)[0]
    expect(r8d0326Line(key)).toContain(r8d0326Of(key)!.text)
  })
})
