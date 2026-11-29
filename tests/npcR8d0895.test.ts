import { describe, it, expect } from 'vitest'
import { R8D0895, r8d0895Of, r8d0895Line, r8d0895Level, isR8D0895, r8d0895Ids } from '../shared/social/npcR8d0895'

describe('NPC 大方胆', () => {
  it('每人都有大方胆记录', () => {
    for (const key of Object.keys(R8D0895)) {
      const v = r8d0895Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0895Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0895)[0]
    const v = r8d0895Of(key)!
    v.text = '污染'
    expect(r8d0895Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0895Of(bad)).toBeNull()
      expect(r8d0895Line(bad)).toBe('')
      expect(r8d0895Level(bad)).toBe(0)
      expect(isR8D0895(bad)).toBe(false)
    }
  })

  it('r8d0895Ids 与表键一致', () => {
    expect(r8d0895Ids()).toEqual(Object.keys(R8D0895))
  })

  it('r8d0895Level / isR8D0895 一致', () => {
    for (const key of Object.keys(R8D0895)) expect(r8d0895Level(key)).toBe(r8d0895Of(key)!.level)
    const hit = Object.keys(R8D0895).find((k) => r8d0895Level(k) >= 5)!
    expect(isR8D0895(hit)).toBe(true)
    expect(isR8D0895('nope')).toBe(false)
  })

  it('r8d0895Line 含文字', () => {
    const key = Object.keys(R8D0895)[0]
    expect(r8d0895Line(key)).toContain(r8d0895Of(key)!.text)
  })
})
