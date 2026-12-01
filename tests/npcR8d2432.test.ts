import { describe, it, expect } from 'vitest'
import { R8D2432, r8d2432Of, r8d2432Line, r8d2432Level, isR8D2432, r8d2432Ids } from '../shared/social/npcR8d2432'

describe('NPC 热情魄', () => {
  it('每人都有热情魄记录', () => {
    for (const key of Object.keys(R8D2432)) {
      const v = r8d2432Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2432Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2432)[0]
    const v = r8d2432Of(key)!
    v.text = '污染'
    expect(r8d2432Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2432Of(bad)).toBeNull()
      expect(r8d2432Line(bad)).toBe('')
      expect(r8d2432Level(bad)).toBe(0)
      expect(isR8D2432(bad)).toBe(false)
    }
  })

  it('r8d2432Ids 与表键一致', () => {
    expect(r8d2432Ids()).toEqual(Object.keys(R8D2432))
  })

  it('r8d2432Level / isR8D2432 一致', () => {
    for (const key of Object.keys(R8D2432)) expect(r8d2432Level(key)).toBe(r8d2432Of(key)!.level)
    const hit = Object.keys(R8D2432).find((k) => r8d2432Level(k) >= 2)!
    expect(isR8D2432(hit)).toBe(true)
    expect(isR8D2432('nope')).toBe(false)
  })

  it('r8d2432Line 含文字', () => {
    const key = Object.keys(R8D2432)[0]
    expect(r8d2432Line(key)).toContain(r8d2432Of(key)!.text)
  })
})
