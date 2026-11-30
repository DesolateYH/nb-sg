import { describe, it, expect } from 'vitest'
import { R8D1221, r8d1221Of, r8d1221Line, r8d1221Level, isR8D1221, r8d1221Ids } from '../shared/social/npcR8d1221'

describe('NPC 认真意', () => {
  it('每人都有认真意记录', () => {
    for (const key of Object.keys(R8D1221)) {
      const v = r8d1221Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1221Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1221)[0]
    const v = r8d1221Of(key)!
    v.text = '污染'
    expect(r8d1221Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1221Of(bad)).toBeNull()
      expect(r8d1221Line(bad)).toBe('')
      expect(r8d1221Level(bad)).toBe(0)
      expect(isR8D1221(bad)).toBe(false)
    }
  })

  it('r8d1221Ids 与表键一致', () => {
    expect(r8d1221Ids()).toEqual(Object.keys(R8D1221))
  })

  it('r8d1221Level / isR8D1221 一致', () => {
    for (const key of Object.keys(R8D1221)) expect(r8d1221Level(key)).toBe(r8d1221Of(key)!.level)
    const hit = Object.keys(R8D1221).find((k) => r8d1221Level(k) >= 1)!
    expect(isR8D1221(hit)).toBe(true)
    expect(isR8D1221('nope')).toBe(false)
  })

  it('r8d1221Line 含文字', () => {
    const key = Object.keys(R8D1221)[0]
    expect(r8d1221Line(key)).toContain(r8d1221Of(key)!.text)
  })
})
