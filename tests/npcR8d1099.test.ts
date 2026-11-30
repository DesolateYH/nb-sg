import { describe, it, expect } from 'vitest'
import { R8D1099, r8d1099Of, r8d1099Line, r8d1099Level, isR8D1099, r8d1099Ids } from '../shared/social/npcR8d1099'

describe('NPC 机智志', () => {
  it('每人都有机智志记录', () => {
    for (const key of Object.keys(R8D1099)) {
      const v = r8d1099Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1099Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1099)[0]
    const v = r8d1099Of(key)!
    v.text = '污染'
    expect(r8d1099Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1099Of(bad)).toBeNull()
      expect(r8d1099Line(bad)).toBe('')
      expect(r8d1099Level(bad)).toBe(0)
      expect(isR8D1099(bad)).toBe(false)
    }
  })

  it('r8d1099Ids 与表键一致', () => {
    expect(r8d1099Ids()).toEqual(Object.keys(R8D1099))
  })

  it('r8d1099Level / isR8D1099 一致', () => {
    for (const key of Object.keys(R8D1099)) expect(r8d1099Level(key)).toBe(r8d1099Of(key)!.level)
    const hit = Object.keys(R8D1099).find((k) => r8d1099Level(k) >= 4)!
    expect(isR8D1099(hit)).toBe(true)
    expect(isR8D1099('nope')).toBe(false)
  })

  it('r8d1099Line 含文字', () => {
    const key = Object.keys(R8D1099)[0]
    expect(r8d1099Line(key)).toContain(r8d1099Of(key)!.text)
  })
})
