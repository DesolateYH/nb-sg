import { describe, it, expect } from 'vitest'
import { R8D0314, r8d0314Of, r8d0314Line, r8d0314Level, isR8D0314, r8d0314Ids } from '../shared/social/npcR8d0314'

describe('NPC 决绝心', () => {
  it('每人都有决绝心记录', () => {
    for (const key of Object.keys(R8D0314)) {
      const v = r8d0314Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0314Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0314)[0]
    const v = r8d0314Of(key)!
    v.text = '污染'
    expect(r8d0314Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0314Of(bad)).toBeNull()
      expect(r8d0314Line(bad)).toBe('')
      expect(r8d0314Level(bad)).toBe(0)
      expect(isR8D0314(bad)).toBe(false)
    }
  })

  it('r8d0314Ids 与表键一致', () => {
    expect(r8d0314Ids()).toEqual(Object.keys(R8D0314))
  })

  it('r8d0314Level / isR8D0314 一致', () => {
    for (const key of Object.keys(R8D0314)) expect(r8d0314Level(key)).toBe(r8d0314Of(key)!.level)
    const hit = Object.keys(R8D0314).find((k) => r8d0314Level(k) >= 4)!
    expect(isR8D0314(hit)).toBe(true)
    expect(isR8D0314('nope')).toBe(false)
  })

  it('r8d0314Line 含文字', () => {
    const key = Object.keys(R8D0314)[0]
    expect(r8d0314Line(key)).toContain(r8d0314Of(key)!.text)
  })
})
