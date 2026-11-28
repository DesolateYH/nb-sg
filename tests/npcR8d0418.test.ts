import { describe, it, expect } from 'vitest'
import { R8D0418, r8d0418Of, r8d0418Line, r8d0418Level, isR8D0418, r8d0418Ids } from '../shared/social/npcR8d0418'

describe('NPC 勤勉气', () => {
  it('每人都有勤勉气记录', () => {
    for (const key of Object.keys(R8D0418)) {
      const v = r8d0418Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0418Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0418)[0]
    const v = r8d0418Of(key)!
    v.text = '污染'
    expect(r8d0418Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0418Of(bad)).toBeNull()
      expect(r8d0418Line(bad)).toBe('')
      expect(r8d0418Level(bad)).toBe(0)
      expect(isR8D0418(bad)).toBe(false)
    }
  })

  it('r8d0418Ids 与表键一致', () => {
    expect(r8d0418Ids()).toEqual(Object.keys(R8D0418))
  })

  it('r8d0418Level / isR8D0418 一致', () => {
    for (const key of Object.keys(R8D0418)) expect(r8d0418Level(key)).toBe(r8d0418Of(key)!.level)
    const hit = Object.keys(R8D0418).find((k) => r8d0418Level(k) >= 3)!
    expect(isR8D0418(hit)).toBe(true)
    expect(isR8D0418('nope')).toBe(false)
  })

  it('r8d0418Line 含文字', () => {
    const key = Object.keys(R8D0418)[0]
    expect(r8d0418Line(key)).toContain(r8d0418Of(key)!.text)
  })
})
