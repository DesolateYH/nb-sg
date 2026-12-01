import { describe, it, expect } from 'vitest'
import { R8D2506, r8d2506Of, r8d2506Line, r8d2506Level, isR8D2506, r8d2506Ids } from '../shared/social/npcR8d2506'

describe('NPC 果敢锐', () => {
  it('每人都有果敢锐记录', () => {
    for (const key of Object.keys(R8D2506)) {
      const v = r8d2506Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2506Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2506)[0]
    const v = r8d2506Of(key)!
    v.text = '污染'
    expect(r8d2506Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2506Of(bad)).toBeNull()
      expect(r8d2506Line(bad)).toBe('')
      expect(r8d2506Level(bad)).toBe(0)
      expect(isR8D2506(bad)).toBe(false)
    }
  })

  it('r8d2506Ids 与表键一致', () => {
    expect(r8d2506Ids()).toEqual(Object.keys(R8D2506))
  })

  it('r8d2506Level / isR8D2506 一致', () => {
    for (const key of Object.keys(R8D2506)) expect(r8d2506Level(key)).toBe(r8d2506Of(key)!.level)
    const hit = Object.keys(R8D2506).find((k) => r8d2506Level(k) >= 1)!
    expect(isR8D2506(hit)).toBe(true)
    expect(isR8D2506('nope')).toBe(false)
  })

  it('r8d2506Line 含文字', () => {
    const key = Object.keys(R8D2506)[0]
    expect(r8d2506Line(key)).toContain(r8d2506Of(key)!.text)
  })
})
