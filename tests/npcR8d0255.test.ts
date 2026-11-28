import { describe, it, expect } from 'vitest'
import { R8D0255, r8d0255Of, r8d0255Line, r8d0255Level, isR8D0255, r8d0255Ids } from '../shared/social/npcR8d0255'

describe('NPC 侠义性', () => {
  it('每人都有侠义性记录', () => {
    for (const key of Object.keys(R8D0255)) {
      const v = r8d0255Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0255Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0255)[0]
    const v = r8d0255Of(key)!
    v.text = '污染'
    expect(r8d0255Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0255Of(bad)).toBeNull()
      expect(r8d0255Line(bad)).toBe('')
      expect(r8d0255Level(bad)).toBe(0)
      expect(isR8D0255(bad)).toBe(false)
    }
  })

  it('r8d0255Ids 与表键一致', () => {
    expect(r8d0255Ids()).toEqual(Object.keys(R8D0255))
  })

  it('r8d0255Level / isR8D0255 一致', () => {
    for (const key of Object.keys(R8D0255)) expect(r8d0255Level(key)).toBe(r8d0255Of(key)!.level)
    const hit = Object.keys(R8D0255).find((k) => r8d0255Level(k) >= 5)!
    expect(isR8D0255(hit)).toBe(true)
    expect(isR8D0255('nope')).toBe(false)
  })

  it('r8d0255Line 含文字', () => {
    const key = Object.keys(R8D0255)[0]
    expect(r8d0255Line(key)).toContain(r8d0255Of(key)!.text)
  })
})
