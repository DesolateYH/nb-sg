import { describe, it, expect } from 'vitest'
import { R8D1604, r8d1604Of, r8d1604Line, r8d1604Level, isR8D1604, r8d1604Ids } from '../shared/social/npcR8d1604'

describe('NPC 伶俐识', () => {
  it('每人都有伶俐识记录', () => {
    for (const key of Object.keys(R8D1604)) {
      const v = r8d1604Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1604Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1604)[0]
    const v = r8d1604Of(key)!
    v.text = '污染'
    expect(r8d1604Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1604Of(bad)).toBeNull()
      expect(r8d1604Line(bad)).toBe('')
      expect(r8d1604Level(bad)).toBe(0)
      expect(isR8D1604(bad)).toBe(false)
    }
  })

  it('r8d1604Ids 与表键一致', () => {
    expect(r8d1604Ids()).toEqual(Object.keys(R8D1604))
  })

  it('r8d1604Level / isR8D1604 一致', () => {
    for (const key of Object.keys(R8D1604)) expect(r8d1604Level(key)).toBe(r8d1604Of(key)!.level)
    const hit = Object.keys(R8D1604).find((k) => r8d1604Level(k) >= 4)!
    expect(isR8D1604(hit)).toBe(true)
    expect(isR8D1604('nope')).toBe(false)
  })

  it('r8d1604Line 含文字', () => {
    const key = Object.keys(R8D1604)[0]
    expect(r8d1604Line(key)).toContain(r8d1604Of(key)!.text)
  })
})
