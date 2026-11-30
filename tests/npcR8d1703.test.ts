import { describe, it, expect } from 'vitest'
import { R8D1703, r8d1703Of, r8d1703Line, r8d1703Level, isR8D1703, r8d1703Ids } from '../shared/social/npcR8d1703'

describe('NPC 机敏品', () => {
  it('每人都有机敏品记录', () => {
    for (const key of Object.keys(R8D1703)) {
      const v = r8d1703Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1703Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1703)[0]
    const v = r8d1703Of(key)!
    v.text = '污染'
    expect(r8d1703Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1703Of(bad)).toBeNull()
      expect(r8d1703Line(bad)).toBe('')
      expect(r8d1703Level(bad)).toBe(0)
      expect(isR8D1703(bad)).toBe(false)
    }
  })

  it('r8d1703Ids 与表键一致', () => {
    expect(r8d1703Ids()).toEqual(Object.keys(R8D1703))
  })

  it('r8d1703Level / isR8D1703 一致', () => {
    for (const key of Object.keys(R8D1703)) expect(r8d1703Level(key)).toBe(r8d1703Of(key)!.level)
    const hit = Object.keys(R8D1703).find((k) => r8d1703Level(k) >= 3)!
    expect(isR8D1703(hit)).toBe(true)
    expect(isR8D1703('nope')).toBe(false)
  })

  it('r8d1703Line 含文字', () => {
    const key = Object.keys(R8D1703)[0]
    expect(r8d1703Line(key)).toContain(r8d1703Of(key)!.text)
  })
})
