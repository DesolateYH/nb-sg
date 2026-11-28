import { describe, it, expect } from 'vitest'
import { R8D0363, r8d0363Of, r8d0363Line, r8d0363Level, isR8D0363, r8d0363Ids } from '../shared/social/npcR8d0363'

describe('NPC 风趣心', () => {
  it('每人都有风趣心记录', () => {
    for (const key of Object.keys(R8D0363)) {
      const v = r8d0363Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0363Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0363)[0]
    const v = r8d0363Of(key)!
    v.text = '污染'
    expect(r8d0363Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0363Of(bad)).toBeNull()
      expect(r8d0363Line(bad)).toBe('')
      expect(r8d0363Level(bad)).toBe(0)
      expect(isR8D0363(bad)).toBe(false)
    }
  })

  it('r8d0363Ids 与表键一致', () => {
    expect(r8d0363Ids()).toEqual(Object.keys(R8D0363))
  })

  it('r8d0363Level / isR8D0363 一致', () => {
    for (const key of Object.keys(R8D0363)) expect(r8d0363Level(key)).toBe(r8d0363Of(key)!.level)
    const hit = Object.keys(R8D0363).find((k) => r8d0363Level(k) >= 3)!
    expect(isR8D0363(hit)).toBe(true)
    expect(isR8D0363('nope')).toBe(false)
  })

  it('r8d0363Line 含文字', () => {
    const key = Object.keys(R8D0363)[0]
    expect(r8d0363Line(key)).toContain(r8d0363Of(key)!.text)
  })
})
