import { describe, it, expect } from 'vitest'
import { R8D1244, r8d1244Of, r8d1244Line, r8d1244Level, isR8D1244, r8d1244Ids } from '../shared/social/npcR8d1244'

describe('NPC 小心意', () => {
  it('每人都有小心意记录', () => {
    for (const key of Object.keys(R8D1244)) {
      const v = r8d1244Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1244Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1244)[0]
    const v = r8d1244Of(key)!
    v.text = '污染'
    expect(r8d1244Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1244Of(bad)).toBeNull()
      expect(r8d1244Line(bad)).toBe('')
      expect(r8d1244Level(bad)).toBe(0)
      expect(isR8D1244(bad)).toBe(false)
    }
  })

  it('r8d1244Ids 与表键一致', () => {
    expect(r8d1244Ids()).toEqual(Object.keys(R8D1244))
  })

  it('r8d1244Level / isR8D1244 一致', () => {
    for (const key of Object.keys(R8D1244)) expect(r8d1244Level(key)).toBe(r8d1244Of(key)!.level)
    const hit = Object.keys(R8D1244).find((k) => r8d1244Level(k) >= 4)!
    expect(isR8D1244(hit)).toBe(true)
    expect(isR8D1244('nope')).toBe(false)
  })

  it('r8d1244Line 含文字', () => {
    const key = Object.keys(R8D1244)[0]
    expect(r8d1244Line(key)).toContain(r8d1244Of(key)!.text)
  })
})
