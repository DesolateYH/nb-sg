import { describe, it, expect } from 'vitest'
import { R8D0802, r8d0802Of, r8d0802Line, r8d0802Level, isR8D0802, r8d0802Ids } from '../shared/social/npcR8d0802'

describe('NPC 睿智胆', () => {
  it('每人都有睿智胆记录', () => {
    for (const key of Object.keys(R8D0802)) {
      const v = r8d0802Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0802Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0802)[0]
    const v = r8d0802Of(key)!
    v.text = '污染'
    expect(r8d0802Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0802Of(bad)).toBeNull()
      expect(r8d0802Line(bad)).toBe('')
      expect(r8d0802Level(bad)).toBe(0)
      expect(isR8D0802(bad)).toBe(false)
    }
  })

  it('r8d0802Ids 与表键一致', () => {
    expect(r8d0802Ids()).toEqual(Object.keys(R8D0802))
  })

  it('r8d0802Level / isR8D0802 一致', () => {
    for (const key of Object.keys(R8D0802)) expect(r8d0802Level(key)).toBe(r8d0802Of(key)!.level)
    const hit = Object.keys(R8D0802).find((k) => r8d0802Level(k) >= 2)!
    expect(isR8D0802(hit)).toBe(true)
    expect(isR8D0802('nope')).toBe(false)
  })

  it('r8d0802Line 含文字', () => {
    const key = Object.keys(R8D0802)[0]
    expect(r8d0802Line(key)).toContain(r8d0802Of(key)!.text)
  })
})
