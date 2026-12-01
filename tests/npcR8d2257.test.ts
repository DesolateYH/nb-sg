import { describe, it, expect } from 'vitest'
import { R8D2257, r8d2257Of, r8d2257Line, r8d2257Level, isR8D2257, r8d2257Ids } from '../shared/social/npcR8d2257'

describe('NPC 慈悲态', () => {
  it('每人都有慈悲态记录', () => {
    for (const key of Object.keys(R8D2257)) {
      const v = r8d2257Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2257Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2257)[0]
    const v = r8d2257Of(key)!
    v.text = '污染'
    expect(r8d2257Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2257Of(bad)).toBeNull()
      expect(r8d2257Line(bad)).toBe('')
      expect(r8d2257Level(bad)).toBe(0)
      expect(isR8D2257(bad)).toBe(false)
    }
  })

  it('r8d2257Ids 与表键一致', () => {
    expect(r8d2257Ids()).toEqual(Object.keys(R8D2257))
  })

  it('r8d2257Level / isR8D2257 一致', () => {
    for (const key of Object.keys(R8D2257)) expect(r8d2257Level(key)).toBe(r8d2257Of(key)!.level)
    const hit = Object.keys(R8D2257).find((k) => r8d2257Level(k) >= 2)!
    expect(isR8D2257(hit)).toBe(true)
    expect(isR8D2257('nope')).toBe(false)
  })

  it('r8d2257Line 含文字', () => {
    const key = Object.keys(R8D2257)[0]
    expect(r8d2257Line(key)).toContain(r8d2257Of(key)!.text)
  })
})
