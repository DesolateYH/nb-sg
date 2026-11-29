import { describe, it, expect } from 'vitest'
import { R8D0718, r8d0718Of, r8d0718Line, r8d0718Level, isR8D0718, r8d0718Ids } from '../shared/social/npcR8d0718'

describe('NPC 勤勉骨', () => {
  it('每人都有勤勉骨记录', () => {
    for (const key of Object.keys(R8D0718)) {
      const v = r8d0718Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0718Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0718)[0]
    const v = r8d0718Of(key)!
    v.text = '污染'
    expect(r8d0718Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0718Of(bad)).toBeNull()
      expect(r8d0718Line(bad)).toBe('')
      expect(r8d0718Level(bad)).toBe(0)
      expect(isR8D0718(bad)).toBe(false)
    }
  })

  it('r8d0718Ids 与表键一致', () => {
    expect(r8d0718Ids()).toEqual(Object.keys(R8D0718))
  })

  it('r8d0718Level / isR8D0718 一致', () => {
    for (const key of Object.keys(R8D0718)) expect(r8d0718Level(key)).toBe(r8d0718Of(key)!.level)
    const hit = Object.keys(R8D0718).find((k) => r8d0718Level(k) >= 3)!
    expect(isR8D0718(hit)).toBe(true)
    expect(isR8D0718('nope')).toBe(false)
  })

  it('r8d0718Line 含文字', () => {
    const key = Object.keys(R8D0718)[0]
    expect(r8d0718Line(key)).toContain(r8d0718Of(key)!.text)
  })
})
