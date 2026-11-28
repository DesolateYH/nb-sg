import { describe, it, expect } from 'vitest'
import { R8D0238, r8d0238Of, r8d0238Line, r8d0238Level, isR8D0238, r8d0238Ids } from '../shared/social/npcR8d0238'

describe('NPC 和善性', () => {
  it('每人都有和善性记录', () => {
    for (const key of Object.keys(R8D0238)) {
      const v = r8d0238Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0238Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0238)[0]
    const v = r8d0238Of(key)!
    v.text = '污染'
    expect(r8d0238Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0238Of(bad)).toBeNull()
      expect(r8d0238Line(bad)).toBe('')
      expect(r8d0238Level(bad)).toBe(0)
      expect(isR8D0238(bad)).toBe(false)
    }
  })

  it('r8d0238Ids 与表键一致', () => {
    expect(r8d0238Ids()).toEqual(Object.keys(R8D0238))
  })

  it('r8d0238Level / isR8D0238 一致', () => {
    for (const key of Object.keys(R8D0238)) expect(r8d0238Level(key)).toBe(r8d0238Of(key)!.level)
    const hit = Object.keys(R8D0238).find((k) => r8d0238Level(k) >= 3)!
    expect(isR8D0238(hit)).toBe(true)
    expect(isR8D0238('nope')).toBe(false)
  })

  it('r8d0238Line 含文字', () => {
    const key = Object.keys(R8D0238)[0]
    expect(r8d0238Line(key)).toContain(r8d0238Of(key)!.text)
  })
})
