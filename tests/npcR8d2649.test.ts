import { describe, it, expect } from 'vitest'
import { R8D2649, r8d2649Of, r8d2649Line, r8d2649Level, isR8D2649, r8d2649Ids } from '../shared/social/npcR8d2649'

describe('NPC 圆滑韧', () => {
  it('每人都有圆滑韧记录', () => {
    for (const key of Object.keys(R8D2649)) {
      const v = r8d2649Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2649Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2649)[0]
    const v = r8d2649Of(key)!
    v.text = '污染'
    expect(r8d2649Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2649Of(bad)).toBeNull()
      expect(r8d2649Line(bad)).toBe('')
      expect(r8d2649Level(bad)).toBe(0)
      expect(isR8D2649(bad)).toBe(false)
    }
  })

  it('r8d2649Ids 与表键一致', () => {
    expect(r8d2649Ids()).toEqual(Object.keys(R8D2649))
  })

  it('r8d2649Level / isR8D2649 一致', () => {
    for (const key of Object.keys(R8D2649)) expect(r8d2649Level(key)).toBe(r8d2649Of(key)!.level)
    const hit = Object.keys(R8D2649).find((k) => r8d2649Level(k) >= 4)!
    expect(isR8D2649(hit)).toBe(true)
    expect(isR8D2649('nope')).toBe(false)
  })

  it('r8d2649Line 含文字', () => {
    const key = Object.keys(R8D2649)[0]
    expect(r8d2649Line(key)).toContain(r8d2649Of(key)!.text)
  })
})
