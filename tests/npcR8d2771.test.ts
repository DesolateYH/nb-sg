import { describe, it, expect } from 'vitest'
import { R8D2771, r8d2771Of, r8d2771Line, r8d2771Level, isR8D2771, r8d2771Ids } from '../shared/social/npcR8d2771'

describe('NPC 大胆朗', () => {
  it('每人都有大胆朗记录', () => {
    for (const key of Object.keys(R8D2771)) {
      const v = r8d2771Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2771Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2771)[0]
    const v = r8d2771Of(key)!
    v.text = '污染'
    expect(r8d2771Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2771Of(bad)).toBeNull()
      expect(r8d2771Line(bad)).toBe('')
      expect(r8d2771Level(bad)).toBe(0)
      expect(isR8D2771(bad)).toBe(false)
    }
  })

  it('r8d2771Ids 与表键一致', () => {
    expect(r8d2771Ids()).toEqual(Object.keys(R8D2771))
  })

  it('r8d2771Level / isR8D2771 一致', () => {
    for (const key of Object.keys(R8D2771)) expect(r8d2771Level(key)).toBe(r8d2771Of(key)!.level)
    const hit = Object.keys(R8D2771).find((k) => r8d2771Level(k) >= 1)!
    expect(isR8D2771(hit)).toBe(true)
    expect(isR8D2771('nope')).toBe(false)
  })

  it('r8d2771Line 含文字', () => {
    const key = Object.keys(R8D2771)[0]
    expect(r8d2771Line(key)).toContain(r8d2771Of(key)!.text)
  })
})
