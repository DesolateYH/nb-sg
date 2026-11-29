import { describe, it, expect } from 'vitest'
import { R8D0806, r8d0806Of, r8d0806Line, r8d0806Level, isR8D0806, r8d0806Ids } from '../shared/social/npcR8d0806'

describe('NPC 果敢胆', () => {
  it('每人都有果敢胆记录', () => {
    for (const key of Object.keys(R8D0806)) {
      const v = r8d0806Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0806Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0806)[0]
    const v = r8d0806Of(key)!
    v.text = '污染'
    expect(r8d0806Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0806Of(bad)).toBeNull()
      expect(r8d0806Line(bad)).toBe('')
      expect(r8d0806Level(bad)).toBe(0)
      expect(isR8D0806(bad)).toBe(false)
    }
  })

  it('r8d0806Ids 与表键一致', () => {
    expect(r8d0806Ids()).toEqual(Object.keys(R8D0806))
  })

  it('r8d0806Level / isR8D0806 一致', () => {
    for (const key of Object.keys(R8D0806)) expect(r8d0806Level(key)).toBe(r8d0806Of(key)!.level)
    const hit = Object.keys(R8D0806).find((k) => r8d0806Level(k) >= 1)!
    expect(isR8D0806(hit)).toBe(true)
    expect(isR8D0806('nope')).toBe(false)
  })

  it('r8d0806Line 含文字', () => {
    const key = Object.keys(R8D0806)[0]
    expect(r8d0806Line(key)).toContain(r8d0806Of(key)!.text)
  })
})
