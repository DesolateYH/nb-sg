import { describe, it, expect } from 'vitest'
import { R8D1409, r8d1409Of, r8d1409Line, r8d1409Level, isR8D1409, r8d1409Ids } from '../shared/social/npcR8d1409'

describe('NPC 沉着思', () => {
  it('每人都有沉着思记录', () => {
    for (const key of Object.keys(R8D1409)) {
      const v = r8d1409Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1409Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1409)[0]
    const v = r8d1409Of(key)!
    v.text = '污染'
    expect(r8d1409Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1409Of(bad)).toBeNull()
      expect(r8d1409Line(bad)).toBe('')
      expect(r8d1409Level(bad)).toBe(0)
      expect(isR8D1409(bad)).toBe(false)
    }
  })

  it('r8d1409Ids 与表键一致', () => {
    expect(r8d1409Ids()).toEqual(Object.keys(R8D1409))
  })

  it('r8d1409Level / isR8D1409 一致', () => {
    for (const key of Object.keys(R8D1409)) expect(r8d1409Level(key)).toBe(r8d1409Of(key)!.level)
    const hit = Object.keys(R8D1409).find((k) => r8d1409Level(k) >= 4)!
    expect(isR8D1409(hit)).toBe(true)
    expect(isR8D1409('nope')).toBe(false)
  })

  it('r8d1409Line 含文字', () => {
    const key = Object.keys(R8D1409)[0]
    expect(r8d1409Line(key)).toContain(r8d1409Of(key)!.text)
  })
})
