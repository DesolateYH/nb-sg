import { describe, it, expect } from 'vitest'
import { R8D2859, r8d2859Of, r8d2859Line, r8d2859Level, isR8D2859, r8d2859Ids } from '../shared/social/npcR8d2859'

describe('NPC 纯真肃', () => {
  it('每人都有纯真肃记录', () => {
    for (const key of Object.keys(R8D2859)) {
      const v = r8d2859Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2859Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2859)[0]
    const v = r8d2859Of(key)!
    v.text = '污染'
    expect(r8d2859Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2859Of(bad)).toBeNull()
      expect(r8d2859Line(bad)).toBe('')
      expect(r8d2859Level(bad)).toBe(0)
      expect(isR8D2859(bad)).toBe(false)
    }
  })

  it('r8d2859Ids 与表键一致', () => {
    expect(r8d2859Ids()).toEqual(Object.keys(R8D2859))
  })

  it('r8d2859Level / isR8D2859 一致', () => {
    for (const key of Object.keys(R8D2859)) expect(r8d2859Level(key)).toBe(r8d2859Of(key)!.level)
    const hit = Object.keys(R8D2859).find((k) => r8d2859Level(k) >= 4)!
    expect(isR8D2859(hit)).toBe(true)
    expect(isR8D2859('nope')).toBe(false)
  })

  it('r8d2859Line 含文字', () => {
    const key = Object.keys(R8D2859)[0]
    expect(r8d2859Line(key)).toContain(r8d2859Of(key)!.text)
  })
})
