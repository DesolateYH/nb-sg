import { describe, it, expect } from 'vitest'
import { R8D0358, r8d0358Of, r8d0358Line, r8d0358Level, isR8D0358, r8d0358Ids } from '../shared/social/npcR8d0358'

describe('NPC 善良心', () => {
  it('每人都有善良心记录', () => {
    for (const key of Object.keys(R8D0358)) {
      const v = r8d0358Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0358Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0358)[0]
    const v = r8d0358Of(key)!
    v.text = '污染'
    expect(r8d0358Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0358Of(bad)).toBeNull()
      expect(r8d0358Line(bad)).toBe('')
      expect(r8d0358Level(bad)).toBe(0)
      expect(isR8D0358(bad)).toBe(false)
    }
  })

  it('r8d0358Ids 与表键一致', () => {
    expect(r8d0358Ids()).toEqual(Object.keys(R8D0358))
  })

  it('r8d0358Level / isR8D0358 一致', () => {
    for (const key of Object.keys(R8D0358)) expect(r8d0358Level(key)).toBe(r8d0358Of(key)!.level)
    const hit = Object.keys(R8D0358).find((k) => r8d0358Level(k) >= 3)!
    expect(isR8D0358(hit)).toBe(true)
    expect(isR8D0358('nope')).toBe(false)
  })

  it('r8d0358Line 含文字', () => {
    const key = Object.keys(R8D0358)[0]
    expect(r8d0358Line(key)).toContain(r8d0358Of(key)!.text)
  })
})
