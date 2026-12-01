import { describe, it, expect } from 'vitest'
import { R8D2415, r8d2415Of, r8d2415Line, r8d2415Level, isR8D2415, r8d2415Ids } from '../shared/social/npcR8d2415'

describe('NPC 刚强魄', () => {
  it('每人都有刚强魄记录', () => {
    for (const key of Object.keys(R8D2415)) {
      const v = r8d2415Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2415Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2415)[0]
    const v = r8d2415Of(key)!
    v.text = '污染'
    expect(r8d2415Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2415Of(bad)).toBeNull()
      expect(r8d2415Line(bad)).toBe('')
      expect(r8d2415Level(bad)).toBe(0)
      expect(isR8D2415(bad)).toBe(false)
    }
  })

  it('r8d2415Ids 与表键一致', () => {
    expect(r8d2415Ids()).toEqual(Object.keys(R8D2415))
  })

  it('r8d2415Level / isR8D2415 一致', () => {
    for (const key of Object.keys(R8D2415)) expect(r8d2415Level(key)).toBe(r8d2415Of(key)!.level)
    const hit = Object.keys(R8D2415).find((k) => r8d2415Level(k) >= 5)!
    expect(isR8D2415(hit)).toBe(true)
    expect(isR8D2415('nope')).toBe(false)
  })

  it('r8d2415Line 含文字', () => {
    const key = Object.keys(R8D2415)[0]
    expect(r8d2415Line(key)).toContain(r8d2415Of(key)!.text)
  })
})
