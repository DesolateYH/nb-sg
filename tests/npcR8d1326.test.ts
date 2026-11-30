import { describe, it, expect } from 'vitest'
import { R8D1326, r8d1326Of, r8d1326Line, r8d1326Level, isR8D1326, r8d1326Ids } from '../shared/social/npcR8d1326'

describe('NPC 踏实念', () => {
  it('每人都有踏实念记录', () => {
    for (const key of Object.keys(R8D1326)) {
      const v = r8d1326Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1326Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1326)[0]
    const v = r8d1326Of(key)!
    v.text = '污染'
    expect(r8d1326Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1326Of(bad)).toBeNull()
      expect(r8d1326Line(bad)).toBe('')
      expect(r8d1326Level(bad)).toBe(0)
      expect(isR8D1326(bad)).toBe(false)
    }
  })

  it('r8d1326Ids 与表键一致', () => {
    expect(r8d1326Ids()).toEqual(Object.keys(R8D1326))
  })

  it('r8d1326Level / isR8D1326 一致', () => {
    for (const key of Object.keys(R8D1326)) expect(r8d1326Level(key)).toBe(r8d1326Of(key)!.level)
    const hit = Object.keys(R8D1326).find((k) => r8d1326Level(k) >= 1)!
    expect(isR8D1326(hit)).toBe(true)
    expect(isR8D1326('nope')).toBe(false)
  })

  it('r8d1326Line 含文字', () => {
    const key = Object.keys(R8D1326)[0]
    expect(r8d1326Line(key)).toContain(r8d1326Of(key)!.text)
  })
})
