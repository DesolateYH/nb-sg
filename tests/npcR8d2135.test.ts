import { describe, it, expect } from 'vitest'
import { R8D2135, r8d2135Of, r8d2135Line, r8d2135Level, isR8D2135, r8d2135Ids } from '../shared/social/npcR8d2135'

describe('NPC 豁达姿', () => {
  it('每人都有豁达姿记录', () => {
    for (const key of Object.keys(R8D2135)) {
      const v = r8d2135Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2135Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2135)[0]
    const v = r8d2135Of(key)!
    v.text = '污染'
    expect(r8d2135Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2135Of(bad)).toBeNull()
      expect(r8d2135Line(bad)).toBe('')
      expect(r8d2135Level(bad)).toBe(0)
      expect(isR8D2135(bad)).toBe(false)
    }
  })

  it('r8d2135Ids 与表键一致', () => {
    expect(r8d2135Ids()).toEqual(Object.keys(R8D2135))
  })

  it('r8d2135Level / isR8D2135 一致', () => {
    for (const key of Object.keys(R8D2135)) expect(r8d2135Level(key)).toBe(r8d2135Of(key)!.level)
    const hit = Object.keys(R8D2135).find((k) => r8d2135Level(k) >= 5)!
    expect(isR8D2135(hit)).toBe(true)
    expect(isR8D2135('nope')).toBe(false)
  })

  it('r8d2135Line 含文字', () => {
    const key = Object.keys(R8D2135)[0]
    expect(r8d2135Line(key)).toContain(r8d2135Of(key)!.text)
  })
})
