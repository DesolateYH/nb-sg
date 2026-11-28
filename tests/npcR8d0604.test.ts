import { describe, it, expect } from 'vitest'
import { R8D0604, r8d0604Of, r8d0604Line, r8d0604Level, isR8D0604, r8d0604Ids } from '../shared/social/npcR8d0604'

describe('NPC 伶俐韵', () => {
  it('每人都有伶俐韵记录', () => {
    for (const key of Object.keys(R8D0604)) {
      const v = r8d0604Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0604Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0604)[0]
    const v = r8d0604Of(key)!
    v.text = '污染'
    expect(r8d0604Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0604Of(bad)).toBeNull()
      expect(r8d0604Line(bad)).toBe('')
      expect(r8d0604Level(bad)).toBe(0)
      expect(isR8D0604(bad)).toBe(false)
    }
  })

  it('r8d0604Ids 与表键一致', () => {
    expect(r8d0604Ids()).toEqual(Object.keys(R8D0604))
  })

  it('r8d0604Level / isR8D0604 一致', () => {
    for (const key of Object.keys(R8D0604)) expect(r8d0604Level(key)).toBe(r8d0604Of(key)!.level)
    const hit = Object.keys(R8D0604).find((k) => r8d0604Level(k) >= 4)!
    expect(isR8D0604(hit)).toBe(true)
    expect(isR8D0604('nope')).toBe(false)
  })

  it('r8d0604Line 含文字', () => {
    const key = Object.keys(R8D0604)[0]
    expect(r8d0604Line(key)).toContain(r8d0604Of(key)!.text)
  })
})
