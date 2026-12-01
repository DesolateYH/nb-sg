import { describe, it, expect } from 'vitest'
import { R8D2326, r8d2326Of, r8d2326Line, r8d2326Level, isR8D2326, r8d2326Ids } from '../shared/social/npcR8d2326'

describe('NPC 踏实魂', () => {
  it('每人都有踏实魂记录', () => {
    for (const key of Object.keys(R8D2326)) {
      const v = r8d2326Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2326Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2326)[0]
    const v = r8d2326Of(key)!
    v.text = '污染'
    expect(r8d2326Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2326Of(bad)).toBeNull()
      expect(r8d2326Line(bad)).toBe('')
      expect(r8d2326Level(bad)).toBe(0)
      expect(isR8D2326(bad)).toBe(false)
    }
  })

  it('r8d2326Ids 与表键一致', () => {
    expect(r8d2326Ids()).toEqual(Object.keys(R8D2326))
  })

  it('r8d2326Level / isR8D2326 一致', () => {
    for (const key of Object.keys(R8D2326)) expect(r8d2326Level(key)).toBe(r8d2326Of(key)!.level)
    const hit = Object.keys(R8D2326).find((k) => r8d2326Level(k) >= 1)!
    expect(isR8D2326(hit)).toBe(true)
    expect(isR8D2326('nope')).toBe(false)
  })

  it('r8d2326Line 含文字', () => {
    const key = Object.keys(R8D2326)[0]
    expect(r8d2326Line(key)).toContain(r8d2326Of(key)!.text)
  })
})
