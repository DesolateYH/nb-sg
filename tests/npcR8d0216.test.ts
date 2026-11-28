import { describe, it, expect } from 'vitest'
import { R8D0216, r8d0216Of, r8d0216Line, r8d0216Level, isR8D0216, r8d0216Ids } from '../shared/social/npcR8d0216'

describe('NPC 倔强性', () => {
  it('每人都有倔强性记录', () => {
    for (const key of Object.keys(R8D0216)) {
      const v = r8d0216Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0216Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0216)[0]
    const v = r8d0216Of(key)!
    v.text = '污染'
    expect(r8d0216Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0216Of(bad)).toBeNull()
      expect(r8d0216Line(bad)).toBe('')
      expect(r8d0216Level(bad)).toBe(0)
      expect(isR8D0216(bad)).toBe(false)
    }
  })

  it('r8d0216Ids 与表键一致', () => {
    expect(r8d0216Ids()).toEqual(Object.keys(R8D0216))
  })

  it('r8d0216Level / isR8D0216 一致', () => {
    for (const key of Object.keys(R8D0216)) expect(r8d0216Level(key)).toBe(r8d0216Of(key)!.level)
    const hit = Object.keys(R8D0216).find((k) => r8d0216Level(k) >= 1)!
    expect(isR8D0216(hit)).toBe(true)
    expect(isR8D0216('nope')).toBe(false)
  })

  it('r8d0216Line 含文字', () => {
    const key = Object.keys(R8D0216)[0]
    expect(r8d0216Line(key)).toContain(r8d0216Of(key)!.text)
  })
})
