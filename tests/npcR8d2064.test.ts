import { describe, it, expect } from 'vitest'
import { R8D2064, r8d2064Of, r8d2064Line, r8d2064Level, isR8D2064, r8d2064Ids } from '../shared/social/npcR8d2064'

describe('NPC 滑稽风', () => {
  it('每人都有滑稽风记录', () => {
    for (const key of Object.keys(R8D2064)) {
      const v = r8d2064Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2064Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2064)[0]
    const v = r8d2064Of(key)!
    v.text = '污染'
    expect(r8d2064Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2064Of(bad)).toBeNull()
      expect(r8d2064Line(bad)).toBe('')
      expect(r8d2064Level(bad)).toBe(0)
      expect(isR8D2064(bad)).toBe(false)
    }
  })

  it('r8d2064Ids 与表键一致', () => {
    expect(r8d2064Ids()).toEqual(Object.keys(R8D2064))
  })

  it('r8d2064Level / isR8D2064 一致', () => {
    for (const key of Object.keys(R8D2064)) expect(r8d2064Level(key)).toBe(r8d2064Of(key)!.level)
    const hit = Object.keys(R8D2064).find((k) => r8d2064Level(k) >= 4)!
    expect(isR8D2064(hit)).toBe(true)
    expect(isR8D2064('nope')).toBe(false)
  })

  it('r8d2064Line 含文字', () => {
    const key = Object.keys(R8D2064)[0]
    expect(r8d2064Line(key)).toContain(r8d2064Of(key)!.text)
  })
})
