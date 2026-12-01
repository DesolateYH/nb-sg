import { describe, it, expect } from 'vitest'
import { R8D2409, r8d2409Of, r8d2409Line, r8d2409Level, isR8D2409, r8d2409Ids } from '../shared/social/npcR8d2409'

describe('NPC 沉着魄', () => {
  it('每人都有沉着魄记录', () => {
    for (const key of Object.keys(R8D2409)) {
      const v = r8d2409Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2409Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2409)[0]
    const v = r8d2409Of(key)!
    v.text = '污染'
    expect(r8d2409Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2409Of(bad)).toBeNull()
      expect(r8d2409Line(bad)).toBe('')
      expect(r8d2409Level(bad)).toBe(0)
      expect(isR8D2409(bad)).toBe(false)
    }
  })

  it('r8d2409Ids 与表键一致', () => {
    expect(r8d2409Ids()).toEqual(Object.keys(R8D2409))
  })

  it('r8d2409Level / isR8D2409 一致', () => {
    for (const key of Object.keys(R8D2409)) expect(r8d2409Level(key)).toBe(r8d2409Of(key)!.level)
    const hit = Object.keys(R8D2409).find((k) => r8d2409Level(k) >= 4)!
    expect(isR8D2409(hit)).toBe(true)
    expect(isR8D2409('nope')).toBe(false)
  })

  it('r8d2409Line 含文字', () => {
    const key = Object.keys(R8D2409)[0]
    expect(r8d2409Line(key)).toContain(r8d2409Of(key)!.text)
  })
})
