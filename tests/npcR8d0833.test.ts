import { describe, it, expect } from 'vitest'
import { R8D0833, r8d0833Of, r8d0833Line, r8d0833Level, isR8D0833, r8d0833Ids } from '../shared/social/npcR8d0833'

describe('NPC 开朗胆', () => {
  it('每人都有开朗胆记录', () => {
    for (const key of Object.keys(R8D0833)) {
      const v = r8d0833Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0833Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0833)[0]
    const v = r8d0833Of(key)!
    v.text = '污染'
    expect(r8d0833Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0833Of(bad)).toBeNull()
      expect(r8d0833Line(bad)).toBe('')
      expect(r8d0833Level(bad)).toBe(0)
      expect(isR8D0833(bad)).toBe(false)
    }
  })

  it('r8d0833Ids 与表键一致', () => {
    expect(r8d0833Ids()).toEqual(Object.keys(R8D0833))
  })

  it('r8d0833Level / isR8D0833 一致', () => {
    for (const key of Object.keys(R8D0833)) expect(r8d0833Level(key)).toBe(r8d0833Of(key)!.level)
    const hit = Object.keys(R8D0833).find((k) => r8d0833Level(k) >= 3)!
    expect(isR8D0833(hit)).toBe(true)
    expect(isR8D0833('nope')).toBe(false)
  })

  it('r8d0833Line 含文字', () => {
    const key = Object.keys(R8D0833)[0]
    expect(r8d0833Line(key)).toContain(r8d0833Of(key)!.text)
  })
})
