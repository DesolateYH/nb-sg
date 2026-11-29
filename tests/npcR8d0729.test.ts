import { describe, it, expect } from 'vitest'
import { R8D0729, r8d0729Of, r8d0729Line, r8d0729Level, isR8D0729, r8d0729Ids } from '../shared/social/npcR8d0729'

describe('NPC 忠厚骨', () => {
  it('每人都有忠厚骨记录', () => {
    for (const key of Object.keys(R8D0729)) {
      const v = r8d0729Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0729Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0729)[0]
    const v = r8d0729Of(key)!
    v.text = '污染'
    expect(r8d0729Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0729Of(bad)).toBeNull()
      expect(r8d0729Line(bad)).toBe('')
      expect(r8d0729Level(bad)).toBe(0)
      expect(isR8D0729(bad)).toBe(false)
    }
  })

  it('r8d0729Ids 与表键一致', () => {
    expect(r8d0729Ids()).toEqual(Object.keys(R8D0729))
  })

  it('r8d0729Level / isR8D0729 一致', () => {
    for (const key of Object.keys(R8D0729)) expect(r8d0729Level(key)).toBe(r8d0729Of(key)!.level)
    const hit = Object.keys(R8D0729).find((k) => r8d0729Level(k) >= 4)!
    expect(isR8D0729(hit)).toBe(true)
    expect(isR8D0729('nope')).toBe(false)
  })

  it('r8d0729Line 含文字', () => {
    const key = Object.keys(R8D0729)[0]
    expect(r8d0729Line(key)).toContain(r8d0729Of(key)!.text)
  })
})
