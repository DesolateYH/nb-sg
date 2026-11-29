import { describe, it, expect } from 'vitest'
import { R8D0751, r8d0751Of, r8d0751Line, r8d0751Level, isR8D0751, r8d0751Ids } from '../shared/social/npcR8d0751'

describe('NPC 正直骨', () => {
  it('每人都有正直骨记录', () => {
    for (const key of Object.keys(R8D0751)) {
      const v = r8d0751Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0751Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0751)[0]
    const v = r8d0751Of(key)!
    v.text = '污染'
    expect(r8d0751Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0751Of(bad)).toBeNull()
      expect(r8d0751Line(bad)).toBe('')
      expect(r8d0751Level(bad)).toBe(0)
      expect(isR8D0751(bad)).toBe(false)
    }
  })

  it('r8d0751Ids 与表键一致', () => {
    expect(r8d0751Ids()).toEqual(Object.keys(R8D0751))
  })

  it('r8d0751Level / isR8D0751 一致', () => {
    for (const key of Object.keys(R8D0751)) expect(r8d0751Level(key)).toBe(r8d0751Of(key)!.level)
    const hit = Object.keys(R8D0751).find((k) => r8d0751Level(k) >= 1)!
    expect(isR8D0751(hit)).toBe(true)
    expect(isR8D0751('nope')).toBe(false)
  })

  it('r8d0751Line 含文字', () => {
    const key = Object.keys(R8D0751)[0]
    expect(r8d0751Line(key)).toContain(r8d0751Of(key)!.text)
  })
})
