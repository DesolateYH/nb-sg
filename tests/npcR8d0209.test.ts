import { describe, it, expect } from 'vitest'
import { R8D0209, r8d0209Of, r8d0209Line, r8d0209Level, isR8D0209, r8d0209Ids } from '../shared/social/npcR8d0209'

describe('NPC 沉着性', () => {
  it('每人都有沉着性记录', () => {
    for (const key of Object.keys(R8D0209)) {
      const v = r8d0209Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0209Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0209)[0]
    const v = r8d0209Of(key)!
    v.text = '污染'
    expect(r8d0209Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0209Of(bad)).toBeNull()
      expect(r8d0209Line(bad)).toBe('')
      expect(r8d0209Level(bad)).toBe(0)
      expect(isR8D0209(bad)).toBe(false)
    }
  })

  it('r8d0209Ids 与表键一致', () => {
    expect(r8d0209Ids()).toEqual(Object.keys(R8D0209))
  })

  it('r8d0209Level / isR8D0209 一致', () => {
    for (const key of Object.keys(R8D0209)) expect(r8d0209Level(key)).toBe(r8d0209Of(key)!.level)
    const hit = Object.keys(R8D0209).find((k) => r8d0209Level(k) >= 4)!
    expect(isR8D0209(hit)).toBe(true)
    expect(isR8D0209('nope')).toBe(false)
  })

  it('r8d0209Line 含文字', () => {
    const key = Object.keys(R8D0209)[0]
    expect(r8d0209Line(key)).toContain(r8d0209Of(key)!.text)
  })
})
