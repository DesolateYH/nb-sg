import { describe, it, expect } from 'vitest'
import { R8D1404, r8d1404Of, r8d1404Line, r8d1404Level, isR8D1404, r8d1404Ids } from '../shared/social/npcR8d1404'

describe('NPC 伶俐思', () => {
  it('每人都有伶俐思记录', () => {
    for (const key of Object.keys(R8D1404)) {
      const v = r8d1404Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1404Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1404)[0]
    const v = r8d1404Of(key)!
    v.text = '污染'
    expect(r8d1404Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1404Of(bad)).toBeNull()
      expect(r8d1404Line(bad)).toBe('')
      expect(r8d1404Level(bad)).toBe(0)
      expect(isR8D1404(bad)).toBe(false)
    }
  })

  it('r8d1404Ids 与表键一致', () => {
    expect(r8d1404Ids()).toEqual(Object.keys(R8D1404))
  })

  it('r8d1404Level / isR8D1404 一致', () => {
    for (const key of Object.keys(R8D1404)) expect(r8d1404Level(key)).toBe(r8d1404Of(key)!.level)
    const hit = Object.keys(R8D1404).find((k) => r8d1404Level(k) >= 4)!
    expect(isR8D1404(hit)).toBe(true)
    expect(isR8D1404('nope')).toBe(false)
  })

  it('r8d1404Line 含文字', () => {
    const key = Object.keys(R8D1404)[0]
    expect(r8d1404Line(key)).toContain(r8d1404Of(key)!.text)
  })
})
