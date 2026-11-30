import { describe, it, expect } from 'vitest'
import { R8D1888, r8d1888Of, r8d1888Line, r8d1888Level, isR8D1888, r8d1888Ids } from '../shared/social/npcR8d1888'

describe('NPC 清白格', () => {
  it('每人都有清白格记录', () => {
    for (const key of Object.keys(R8D1888)) {
      const v = r8d1888Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1888Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1888)[0]
    const v = r8d1888Of(key)!
    v.text = '污染'
    expect(r8d1888Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1888Of(bad)).toBeNull()
      expect(r8d1888Line(bad)).toBe('')
      expect(r8d1888Level(bad)).toBe(0)
      expect(isR8D1888(bad)).toBe(false)
    }
  })

  it('r8d1888Ids 与表键一致', () => {
    expect(r8d1888Ids()).toEqual(Object.keys(R8D1888))
  })

  it('r8d1888Level / isR8D1888 一致', () => {
    for (const key of Object.keys(R8D1888)) expect(r8d1888Level(key)).toBe(r8d1888Of(key)!.level)
    const hit = Object.keys(R8D1888).find((k) => r8d1888Level(k) >= 3)!
    expect(isR8D1888(hit)).toBe(true)
    expect(isR8D1888('nope')).toBe(false)
  })

  it('r8d1888Line 含文字', () => {
    const key = Object.keys(R8D1888)[0]
    expect(r8d1888Line(key)).toContain(r8d1888Of(key)!.text)
  })
})
