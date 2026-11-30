import { describe, it, expect } from 'vitest'
import { R8D1255, r8d1255Of, r8d1255Line, r8d1255Level, isR8D1255, r8d1255Ids } from '../shared/social/npcR8d1255'

describe('NPC 侠义意', () => {
  it('每人都有侠义意记录', () => {
    for (const key of Object.keys(R8D1255)) {
      const v = r8d1255Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1255Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1255)[0]
    const v = r8d1255Of(key)!
    v.text = '污染'
    expect(r8d1255Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1255Of(bad)).toBeNull()
      expect(r8d1255Line(bad)).toBe('')
      expect(r8d1255Level(bad)).toBe(0)
      expect(isR8D1255(bad)).toBe(false)
    }
  })

  it('r8d1255Ids 与表键一致', () => {
    expect(r8d1255Ids()).toEqual(Object.keys(R8D1255))
  })

  it('r8d1255Level / isR8D1255 一致', () => {
    for (const key of Object.keys(R8D1255)) expect(r8d1255Level(key)).toBe(r8d1255Of(key)!.level)
    const hit = Object.keys(R8D1255).find((k) => r8d1255Level(k) >= 5)!
    expect(isR8D1255(hit)).toBe(true)
    expect(isR8D1255('nope')).toBe(false)
  })

  it('r8d1255Line 含文字', () => {
    const key = Object.keys(R8D1255)[0]
    expect(r8d1255Line(key)).toContain(r8d1255Of(key)!.text)
  })
})
