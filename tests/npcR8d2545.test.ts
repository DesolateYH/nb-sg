import { describe, it, expect } from 'vitest'
import { R8D2545, r8d2545Of, r8d2545Line, r8d2545Level, isR8D2545, r8d2545Ids } from '../shared/social/npcR8d2545'

describe('NPC 警觉锐', () => {
  it('每人都有警觉锐记录', () => {
    for (const key of Object.keys(R8D2545)) {
      const v = r8d2545Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2545Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2545)[0]
    const v = r8d2545Of(key)!
    v.text = '污染'
    expect(r8d2545Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2545Of(bad)).toBeNull()
      expect(r8d2545Line(bad)).toBe('')
      expect(r8d2545Level(bad)).toBe(0)
      expect(isR8D2545(bad)).toBe(false)
    }
  })

  it('r8d2545Ids 与表键一致', () => {
    expect(r8d2545Ids()).toEqual(Object.keys(R8D2545))
  })

  it('r8d2545Level / isR8D2545 一致', () => {
    for (const key of Object.keys(R8D2545)) expect(r8d2545Level(key)).toBe(r8d2545Of(key)!.level)
    const hit = Object.keys(R8D2545).find((k) => r8d2545Level(k) >= 5)!
    expect(isR8D2545(hit)).toBe(true)
    expect(isR8D2545('nope')).toBe(false)
  })

  it('r8d2545Line 含文字', () => {
    const key = Object.keys(R8D2545)[0]
    expect(r8d2545Line(key)).toContain(r8d2545Of(key)!.text)
  })
})
