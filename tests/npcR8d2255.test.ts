import { describe, it, expect } from 'vitest'
import { R8D2255, r8d2255Of, r8d2255Line, r8d2255Level, isR8D2255, r8d2255Ids } from '../shared/social/npcR8d2255'

describe('NPC 侠义态', () => {
  it('每人都有侠义态记录', () => {
    for (const key of Object.keys(R8D2255)) {
      const v = r8d2255Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2255Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2255)[0]
    const v = r8d2255Of(key)!
    v.text = '污染'
    expect(r8d2255Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2255Of(bad)).toBeNull()
      expect(r8d2255Line(bad)).toBe('')
      expect(r8d2255Level(bad)).toBe(0)
      expect(isR8D2255(bad)).toBe(false)
    }
  })

  it('r8d2255Ids 与表键一致', () => {
    expect(r8d2255Ids()).toEqual(Object.keys(R8D2255))
  })

  it('r8d2255Level / isR8D2255 一致', () => {
    for (const key of Object.keys(R8D2255)) expect(r8d2255Level(key)).toBe(r8d2255Of(key)!.level)
    const hit = Object.keys(R8D2255).find((k) => r8d2255Level(k) >= 5)!
    expect(isR8D2255(hit)).toBe(true)
    expect(isR8D2255('nope')).toBe(false)
  })

  it('r8d2255Line 含文字', () => {
    const key = Object.keys(R8D2255)[0]
    expect(r8d2255Line(key)).toContain(r8d2255Of(key)!.text)
  })
})
