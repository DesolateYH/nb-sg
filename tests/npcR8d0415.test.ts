import { describe, it, expect } from 'vitest'
import { R8D0415, r8d0415Of, r8d0415Line, r8d0415Level, isR8D0415, r8d0415Ids } from '../shared/social/npcR8d0415'

describe('NPC 刚强气', () => {
  it('每人都有刚强气记录', () => {
    for (const key of Object.keys(R8D0415)) {
      const v = r8d0415Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0415Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0415)[0]
    const v = r8d0415Of(key)!
    v.text = '污染'
    expect(r8d0415Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0415Of(bad)).toBeNull()
      expect(r8d0415Line(bad)).toBe('')
      expect(r8d0415Level(bad)).toBe(0)
      expect(isR8D0415(bad)).toBe(false)
    }
  })

  it('r8d0415Ids 与表键一致', () => {
    expect(r8d0415Ids()).toEqual(Object.keys(R8D0415))
  })

  it('r8d0415Level / isR8D0415 一致', () => {
    for (const key of Object.keys(R8D0415)) expect(r8d0415Level(key)).toBe(r8d0415Of(key)!.level)
    const hit = Object.keys(R8D0415).find((k) => r8d0415Level(k) >= 5)!
    expect(isR8D0415(hit)).toBe(true)
    expect(isR8D0415('nope')).toBe(false)
  })

  it('r8d0415Line 含文字', () => {
    const key = Object.keys(R8D0415)[0]
    expect(r8d0415Line(key)).toContain(r8d0415Of(key)!.text)
  })
})
