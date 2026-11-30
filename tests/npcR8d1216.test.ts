import { describe, it, expect } from 'vitest'
import { R8D1216, r8d1216Of, r8d1216Line, r8d1216Level, isR8D1216, r8d1216Ids } from '../shared/social/npcR8d1216'

describe('NPC 倔强意', () => {
  it('每人都有倔强意记录', () => {
    for (const key of Object.keys(R8D1216)) {
      const v = r8d1216Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1216Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1216)[0]
    const v = r8d1216Of(key)!
    v.text = '污染'
    expect(r8d1216Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1216Of(bad)).toBeNull()
      expect(r8d1216Line(bad)).toBe('')
      expect(r8d1216Level(bad)).toBe(0)
      expect(isR8D1216(bad)).toBe(false)
    }
  })

  it('r8d1216Ids 与表键一致', () => {
    expect(r8d1216Ids()).toEqual(Object.keys(R8D1216))
  })

  it('r8d1216Level / isR8D1216 一致', () => {
    for (const key of Object.keys(R8D1216)) expect(r8d1216Level(key)).toBe(r8d1216Of(key)!.level)
    const hit = Object.keys(R8D1216).find((k) => r8d1216Level(k) >= 1)!
    expect(isR8D1216(hit)).toBe(true)
    expect(isR8D1216('nope')).toBe(false)
  })

  it('r8d1216Line 含文字', () => {
    const key = Object.keys(R8D1216)[0]
    expect(r8d1216Line(key)).toContain(r8d1216Of(key)!.text)
  })
})
