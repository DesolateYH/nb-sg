import { describe, it, expect } from 'vitest'
import { R8D2404, r8d2404Of, r8d2404Line, r8d2404Level, isR8D2404, r8d2404Ids } from '../shared/social/npcR8d2404'

describe('NPC 伶俐魄', () => {
  it('每人都有伶俐魄记录', () => {
    for (const key of Object.keys(R8D2404)) {
      const v = r8d2404Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2404Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2404)[0]
    const v = r8d2404Of(key)!
    v.text = '污染'
    expect(r8d2404Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2404Of(bad)).toBeNull()
      expect(r8d2404Line(bad)).toBe('')
      expect(r8d2404Level(bad)).toBe(0)
      expect(isR8D2404(bad)).toBe(false)
    }
  })

  it('r8d2404Ids 与表键一致', () => {
    expect(r8d2404Ids()).toEqual(Object.keys(R8D2404))
  })

  it('r8d2404Level / isR8D2404 一致', () => {
    for (const key of Object.keys(R8D2404)) expect(r8d2404Level(key)).toBe(r8d2404Of(key)!.level)
    const hit = Object.keys(R8D2404).find((k) => r8d2404Level(k) >= 4)!
    expect(isR8D2404(hit)).toBe(true)
    expect(isR8D2404('nope')).toBe(false)
  })

  it('r8d2404Line 含文字', () => {
    const key = Object.keys(R8D2404)[0]
    expect(r8d2404Line(key)).toContain(r8d2404Of(key)!.text)
  })
})
