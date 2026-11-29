import { describe, it, expect } from 'vitest'
import { R8D0810, r8d0810Of, r8d0810Line, r8d0810Level, isR8D0810, r8d0810Ids } from '../shared/social/npcR8d0810'

describe('NPC 冷静胆', () => {
  it('每人都有冷静胆记录', () => {
    for (const key of Object.keys(R8D0810)) {
      const v = r8d0810Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0810Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0810)[0]
    const v = r8d0810Of(key)!
    v.text = '污染'
    expect(r8d0810Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0810Of(bad)).toBeNull()
      expect(r8d0810Line(bad)).toBe('')
      expect(r8d0810Level(bad)).toBe(0)
      expect(isR8D0810(bad)).toBe(false)
    }
  })

  it('r8d0810Ids 与表键一致', () => {
    expect(r8d0810Ids()).toEqual(Object.keys(R8D0810))
  })

  it('r8d0810Level / isR8D0810 一致', () => {
    for (const key of Object.keys(R8D0810)) expect(r8d0810Level(key)).toBe(r8d0810Of(key)!.level)
    const hit = Object.keys(R8D0810).find((k) => r8d0810Level(k) >= 5)!
    expect(isR8D0810(hit)).toBe(true)
    expect(isR8D0810('nope')).toBe(false)
  })

  it('r8d0810Line 含文字', () => {
    const key = Object.keys(R8D0810)[0]
    expect(r8d0810Line(key)).toContain(r8d0810Of(key)!.text)
  })
})
