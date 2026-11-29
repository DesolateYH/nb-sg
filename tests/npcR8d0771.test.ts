import { describe, it, expect } from 'vitest'
import { R8D0771, r8d0771Of, r8d0771Line, r8d0771Level, isR8D0771, r8d0771Ids } from '../shared/social/npcR8d0771'

describe('NPC 大胆骨', () => {
  it('每人都有大胆骨记录', () => {
    for (const key of Object.keys(R8D0771)) {
      const v = r8d0771Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0771Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0771)[0]
    const v = r8d0771Of(key)!
    v.text = '污染'
    expect(r8d0771Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0771Of(bad)).toBeNull()
      expect(r8d0771Line(bad)).toBe('')
      expect(r8d0771Level(bad)).toBe(0)
      expect(isR8D0771(bad)).toBe(false)
    }
  })

  it('r8d0771Ids 与表键一致', () => {
    expect(r8d0771Ids()).toEqual(Object.keys(R8D0771))
  })

  it('r8d0771Level / isR8D0771 一致', () => {
    for (const key of Object.keys(R8D0771)) expect(r8d0771Level(key)).toBe(r8d0771Of(key)!.level)
    const hit = Object.keys(R8D0771).find((k) => r8d0771Level(k) >= 1)!
    expect(isR8D0771(hit)).toBe(true)
    expect(isR8D0771('nope')).toBe(false)
  })

  it('r8d0771Line 含文字', () => {
    const key = Object.keys(R8D0771)[0]
    expect(r8d0771Line(key)).toContain(r8d0771Of(key)!.text)
  })
})
