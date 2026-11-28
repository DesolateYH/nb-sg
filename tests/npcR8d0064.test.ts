import { describe, it, expect } from 'vitest'
import { R8D0064, r8d0064Of, r8d0064Line, r8d0064Level, isR8D0064, r8d0064Ids } from '../shared/social/npcR8d0064'

describe('NPC 滑稽度', () => {
  it('每人都有滑稽度记录', () => {
    for (const key of Object.keys(R8D0064)) {
      const v = r8d0064Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0064Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0064)[0]
    const v = r8d0064Of(key)!
    v.text = '污染'
    expect(r8d0064Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0064Of(bad)).toBeNull()
      expect(r8d0064Line(bad)).toBe('')
      expect(r8d0064Level(bad)).toBe(0)
      expect(isR8D0064(bad)).toBe(false)
    }
  })

  it('r8d0064Ids 与表键一致', () => {
    expect(r8d0064Ids()).toEqual(Object.keys(R8D0064))
  })

  it('r8d0064Level / isR8D0064 一致', () => {
    for (const key of Object.keys(R8D0064)) expect(r8d0064Level(key)).toBe(r8d0064Of(key)!.level)
    const hit = Object.keys(R8D0064).find((k) => r8d0064Level(k) >= 4)!
    expect(isR8D0064(hit)).toBe(true)
    expect(isR8D0064('nope')).toBe(false)
  })

  it('r8d0064Line 含文字', () => {
    const key = Object.keys(R8D0064)[0]
    expect(r8d0064Line(key)).toContain(r8d0064Of(key)!.text)
  })
})
