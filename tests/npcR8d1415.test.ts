import { describe, it, expect } from 'vitest'
import { R8D1415, r8d1415Of, r8d1415Line, r8d1415Level, isR8D1415, r8d1415Ids } from '../shared/social/npcR8d1415'

describe('NPC 刚强思', () => {
  it('每人都有刚强思记录', () => {
    for (const key of Object.keys(R8D1415)) {
      const v = r8d1415Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1415Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1415)[0]
    const v = r8d1415Of(key)!
    v.text = '污染'
    expect(r8d1415Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1415Of(bad)).toBeNull()
      expect(r8d1415Line(bad)).toBe('')
      expect(r8d1415Level(bad)).toBe(0)
      expect(isR8D1415(bad)).toBe(false)
    }
  })

  it('r8d1415Ids 与表键一致', () => {
    expect(r8d1415Ids()).toEqual(Object.keys(R8D1415))
  })

  it('r8d1415Level / isR8D1415 一致', () => {
    for (const key of Object.keys(R8D1415)) expect(r8d1415Level(key)).toBe(r8d1415Of(key)!.level)
    const hit = Object.keys(R8D1415).find((k) => r8d1415Level(k) >= 5)!
    expect(isR8D1415(hit)).toBe(true)
    expect(isR8D1415('nope')).toBe(false)
  })

  it('r8d1415Line 含文字', () => {
    const key = Object.keys(R8D1415)[0]
    expect(r8d1415Line(key)).toContain(r8d1415Of(key)!.text)
  })
})
