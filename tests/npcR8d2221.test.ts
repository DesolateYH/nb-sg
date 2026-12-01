import { describe, it, expect } from 'vitest'
import { R8D2221, r8d2221Of, r8d2221Line, r8d2221Level, isR8D2221, r8d2221Ids } from '../shared/social/npcR8d2221'

describe('NPC 认真态', () => {
  it('每人都有认真态记录', () => {
    for (const key of Object.keys(R8D2221)) {
      const v = r8d2221Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2221Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2221)[0]
    const v = r8d2221Of(key)!
    v.text = '污染'
    expect(r8d2221Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2221Of(bad)).toBeNull()
      expect(r8d2221Line(bad)).toBe('')
      expect(r8d2221Level(bad)).toBe(0)
      expect(isR8D2221(bad)).toBe(false)
    }
  })

  it('r8d2221Ids 与表键一致', () => {
    expect(r8d2221Ids()).toEqual(Object.keys(R8D2221))
  })

  it('r8d2221Level / isR8D2221 一致', () => {
    for (const key of Object.keys(R8D2221)) expect(r8d2221Level(key)).toBe(r8d2221Of(key)!.level)
    const hit = Object.keys(R8D2221).find((k) => r8d2221Level(k) >= 1)!
    expect(isR8D2221(hit)).toBe(true)
    expect(isR8D2221('nope')).toBe(false)
  })

  it('r8d2221Line 含文字', () => {
    const key = Object.keys(R8D2221)[0]
    expect(r8d2221Line(key)).toContain(r8d2221Of(key)!.text)
  })
})
