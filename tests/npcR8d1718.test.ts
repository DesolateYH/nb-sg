import { describe, it, expect } from 'vitest'
import { R8D1718, r8d1718Of, r8d1718Line, r8d1718Level, isR8D1718, r8d1718Ids } from '../shared/social/npcR8d1718'

describe('NPC 勤勉品', () => {
  it('每人都有勤勉品记录', () => {
    for (const key of Object.keys(R8D1718)) {
      const v = r8d1718Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1718Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1718)[0]
    const v = r8d1718Of(key)!
    v.text = '污染'
    expect(r8d1718Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1718Of(bad)).toBeNull()
      expect(r8d1718Line(bad)).toBe('')
      expect(r8d1718Level(bad)).toBe(0)
      expect(isR8D1718(bad)).toBe(false)
    }
  })

  it('r8d1718Ids 与表键一致', () => {
    expect(r8d1718Ids()).toEqual(Object.keys(R8D1718))
  })

  it('r8d1718Level / isR8D1718 一致', () => {
    for (const key of Object.keys(R8D1718)) expect(r8d1718Level(key)).toBe(r8d1718Of(key)!.level)
    const hit = Object.keys(R8D1718).find((k) => r8d1718Level(k) >= 3)!
    expect(isR8D1718(hit)).toBe(true)
    expect(isR8D1718('nope')).toBe(false)
  })

  it('r8d1718Line 含文字', () => {
    const key = Object.keys(R8D1718)[0]
    expect(r8d1718Line(key)).toContain(r8d1718Of(key)!.text)
  })
})
