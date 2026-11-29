import { describe, it, expect } from 'vitest'
import { R8D0703, r8d0703Of, r8d0703Line, r8d0703Level, isR8D0703, r8d0703Ids } from '../shared/social/npcR8d0703'

describe('NPC 机敏骨', () => {
  it('每人都有机敏骨记录', () => {
    for (const key of Object.keys(R8D0703)) {
      const v = r8d0703Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0703Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0703)[0]
    const v = r8d0703Of(key)!
    v.text = '污染'
    expect(r8d0703Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0703Of(bad)).toBeNull()
      expect(r8d0703Line(bad)).toBe('')
      expect(r8d0703Level(bad)).toBe(0)
      expect(isR8D0703(bad)).toBe(false)
    }
  })

  it('r8d0703Ids 与表键一致', () => {
    expect(r8d0703Ids()).toEqual(Object.keys(R8D0703))
  })

  it('r8d0703Level / isR8D0703 一致', () => {
    for (const key of Object.keys(R8D0703)) expect(r8d0703Level(key)).toBe(r8d0703Of(key)!.level)
    const hit = Object.keys(R8D0703).find((k) => r8d0703Level(k) >= 3)!
    expect(isR8D0703(hit)).toBe(true)
    expect(isR8D0703('nope')).toBe(false)
  })

  it('r8d0703Line 含文字', () => {
    const key = Object.keys(R8D0703)[0]
    expect(r8d0703Line(key)).toContain(r8d0703Of(key)!.text)
  })
})
