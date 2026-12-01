import { describe, it, expect } from 'vitest'
import { R8D2718, r8d2718Of, r8d2718Line, r8d2718Level, isR8D2718, r8d2718Ids } from '../shared/social/npcR8d2718'

describe('NPC 勤勉朗', () => {
  it('每人都有勤勉朗记录', () => {
    for (const key of Object.keys(R8D2718)) {
      const v = r8d2718Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2718Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2718)[0]
    const v = r8d2718Of(key)!
    v.text = '污染'
    expect(r8d2718Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2718Of(bad)).toBeNull()
      expect(r8d2718Line(bad)).toBe('')
      expect(r8d2718Level(bad)).toBe(0)
      expect(isR8D2718(bad)).toBe(false)
    }
  })

  it('r8d2718Ids 与表键一致', () => {
    expect(r8d2718Ids()).toEqual(Object.keys(R8D2718))
  })

  it('r8d2718Level / isR8D2718 一致', () => {
    for (const key of Object.keys(R8D2718)) expect(r8d2718Level(key)).toBe(r8d2718Of(key)!.level)
    const hit = Object.keys(R8D2718).find((k) => r8d2718Level(k) >= 3)!
    expect(isR8D2718(hit)).toBe(true)
    expect(isR8D2718('nope')).toBe(false)
  })

  it('r8d2718Line 含文字', () => {
    const key = Object.keys(R8D2718)[0]
    expect(r8d2718Line(key)).toContain(r8d2718Of(key)!.text)
  })
})
