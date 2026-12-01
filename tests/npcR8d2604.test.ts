import { describe, it, expect } from 'vitest'
import { R8D2604, r8d2604Of, r8d2604Line, r8d2604Level, isR8D2604, r8d2604Ids } from '../shared/social/npcR8d2604'

describe('NPC 伶俐韧', () => {
  it('每人都有伶俐韧记录', () => {
    for (const key of Object.keys(R8D2604)) {
      const v = r8d2604Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2604Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2604)[0]
    const v = r8d2604Of(key)!
    v.text = '污染'
    expect(r8d2604Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2604Of(bad)).toBeNull()
      expect(r8d2604Line(bad)).toBe('')
      expect(r8d2604Level(bad)).toBe(0)
      expect(isR8D2604(bad)).toBe(false)
    }
  })

  it('r8d2604Ids 与表键一致', () => {
    expect(r8d2604Ids()).toEqual(Object.keys(R8D2604))
  })

  it('r8d2604Level / isR8D2604 一致', () => {
    for (const key of Object.keys(R8D2604)) expect(r8d2604Level(key)).toBe(r8d2604Of(key)!.level)
    const hit = Object.keys(R8D2604).find((k) => r8d2604Level(k) >= 4)!
    expect(isR8D2604(hit)).toBe(true)
    expect(isR8D2604('nope')).toBe(false)
  })

  it('r8d2604Line 含文字', () => {
    const key = Object.keys(R8D2604)[0]
    expect(r8d2604Line(key)).toContain(r8d2604Of(key)!.text)
  })
})
