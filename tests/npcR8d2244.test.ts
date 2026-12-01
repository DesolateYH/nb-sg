import { describe, it, expect } from 'vitest'
import { R8D2244, r8d2244Of, r8d2244Line, r8d2244Level, isR8D2244, r8d2244Ids } from '../shared/social/npcR8d2244'

describe('NPC 小心态', () => {
  it('每人都有小心态记录', () => {
    for (const key of Object.keys(R8D2244)) {
      const v = r8d2244Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2244Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2244)[0]
    const v = r8d2244Of(key)!
    v.text = '污染'
    expect(r8d2244Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2244Of(bad)).toBeNull()
      expect(r8d2244Line(bad)).toBe('')
      expect(r8d2244Level(bad)).toBe(0)
      expect(isR8D2244(bad)).toBe(false)
    }
  })

  it('r8d2244Ids 与表键一致', () => {
    expect(r8d2244Ids()).toEqual(Object.keys(R8D2244))
  })

  it('r8d2244Level / isR8D2244 一致', () => {
    for (const key of Object.keys(R8D2244)) expect(r8d2244Level(key)).toBe(r8d2244Of(key)!.level)
    const hit = Object.keys(R8D2244).find((k) => r8d2244Level(k) >= 4)!
    expect(isR8D2244(hit)).toBe(true)
    expect(isR8D2244('nope')).toBe(false)
  })

  it('r8d2244Line 含文字', () => {
    const key = Object.keys(R8D2244)[0]
    expect(r8d2244Line(key)).toContain(r8d2244Of(key)!.text)
  })
})
