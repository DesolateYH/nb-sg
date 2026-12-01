import { describe, it, expect } from 'vitest'
import { R8D2729, r8d2729Of, r8d2729Line, r8d2729Level, isR8D2729, r8d2729Ids } from '../shared/social/npcR8d2729'

describe('NPC 忠厚朗', () => {
  it('每人都有忠厚朗记录', () => {
    for (const key of Object.keys(R8D2729)) {
      const v = r8d2729Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2729Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2729)[0]
    const v = r8d2729Of(key)!
    v.text = '污染'
    expect(r8d2729Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2729Of(bad)).toBeNull()
      expect(r8d2729Line(bad)).toBe('')
      expect(r8d2729Level(bad)).toBe(0)
      expect(isR8D2729(bad)).toBe(false)
    }
  })

  it('r8d2729Ids 与表键一致', () => {
    expect(r8d2729Ids()).toEqual(Object.keys(R8D2729))
  })

  it('r8d2729Level / isR8D2729 一致', () => {
    for (const key of Object.keys(R8D2729)) expect(r8d2729Level(key)).toBe(r8d2729Of(key)!.level)
    const hit = Object.keys(R8D2729).find((k) => r8d2729Level(k) >= 4)!
    expect(isR8D2729(hit)).toBe(true)
    expect(isR8D2729('nope')).toBe(false)
  })

  it('r8d2729Line 含文字', () => {
    const key = Object.keys(R8D2729)[0]
    expect(r8d2729Line(key)).toContain(r8d2729Of(key)!.text)
  })
})
