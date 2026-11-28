import { describe, it, expect } from 'vitest'
import { R8D0217, r8d0217Of, r8d0217Line, r8d0217Level, isR8D0217, r8d0217Ids } from '../shared/social/npcR8d0217'

describe('NPC 执着性', () => {
  it('每人都有执着性记录', () => {
    for (const key of Object.keys(R8D0217)) {
      const v = r8d0217Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0217Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0217)[0]
    const v = r8d0217Of(key)!
    v.text = '污染'
    expect(r8d0217Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0217Of(bad)).toBeNull()
      expect(r8d0217Line(bad)).toBe('')
      expect(r8d0217Level(bad)).toBe(0)
      expect(isR8D0217(bad)).toBe(false)
    }
  })

  it('r8d0217Ids 与表键一致', () => {
    expect(r8d0217Ids()).toEqual(Object.keys(R8D0217))
  })

  it('r8d0217Level / isR8D0217 一致', () => {
    for (const key of Object.keys(R8D0217)) expect(r8d0217Level(key)).toBe(r8d0217Of(key)!.level)
    const hit = Object.keys(R8D0217).find((k) => r8d0217Level(k) >= 2)!
    expect(isR8D0217(hit)).toBe(true)
    expect(isR8D0217('nope')).toBe(false)
  })

  it('r8d0217Line 含文字', () => {
    const key = Object.keys(R8D0217)[0]
    expect(r8d0217Line(key)).toContain(r8d0217Of(key)!.text)
  })
})
