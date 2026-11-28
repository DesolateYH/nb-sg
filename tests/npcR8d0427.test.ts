import { describe, it, expect } from 'vitest'
import { R8D0427, r8d0427Of, r8d0427Line, r8d0427Level, isR8D0427, r8d0427Ids } from '../shared/social/npcR8d0427'

describe('NPC 稳重气', () => {
  it('每人都有稳重气记录', () => {
    for (const key of Object.keys(R8D0427)) {
      const v = r8d0427Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0427Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0427)[0]
    const v = r8d0427Of(key)!
    v.text = '污染'
    expect(r8d0427Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0427Of(bad)).toBeNull()
      expect(r8d0427Line(bad)).toBe('')
      expect(r8d0427Level(bad)).toBe(0)
      expect(isR8D0427(bad)).toBe(false)
    }
  })

  it('r8d0427Ids 与表键一致', () => {
    expect(r8d0427Ids()).toEqual(Object.keys(R8D0427))
  })

  it('r8d0427Level / isR8D0427 一致', () => {
    for (const key of Object.keys(R8D0427)) expect(r8d0427Level(key)).toBe(r8d0427Of(key)!.level)
    const hit = Object.keys(R8D0427).find((k) => r8d0427Level(k) >= 2)!
    expect(isR8D0427(hit)).toBe(true)
    expect(isR8D0427('nope')).toBe(false)
  })

  it('r8d0427Line 含文字', () => {
    const key = Object.keys(R8D0427)[0]
    expect(r8d0427Line(key)).toContain(r8d0427Of(key)!.text)
  })
})
