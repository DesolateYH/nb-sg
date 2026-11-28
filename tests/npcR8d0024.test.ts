import { describe, it, expect } from 'vitest'
import { R8D0024, r8d0024Of, r8d0024Line, r8d0024Level, isR8D0024, r8d0024Ids } from '../shared/social/npcR8d0024'

describe('NPC 细心度', () => {
  it('每人都有细心度记录', () => {
    for (const key of Object.keys(R8D0024)) {
      const v = r8d0024Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0024Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0024)[0]
    const v = r8d0024Of(key)!
    v.text = '污染'
    expect(r8d0024Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0024Of(bad)).toBeNull()
      expect(r8d0024Line(bad)).toBe('')
      expect(r8d0024Level(bad)).toBe(0)
      expect(isR8D0024(bad)).toBe(false)
    }
  })

  it('r8d0024Ids 与表键一致', () => {
    expect(r8d0024Ids()).toEqual(Object.keys(R8D0024))
  })

  it('r8d0024Level / isR8D0024 一致', () => {
    for (const key of Object.keys(R8D0024)) expect(r8d0024Level(key)).toBe(r8d0024Of(key)!.level)
    const hit = Object.keys(R8D0024).find((k) => r8d0024Level(k) >= 4)!
    expect(isR8D0024(hit)).toBe(true)
    expect(isR8D0024('nope')).toBe(false)
  })

  it('r8d0024Line 含文字', () => {
    const key = Object.keys(R8D0024)[0]
    expect(r8d0024Line(key)).toContain(r8d0024Of(key)!.text)
  })
})
