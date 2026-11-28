import { describe, it, expect } from 'vitest'
import { R8D0081, r8d0081Of, r8d0081Line, r8d0081Level, isR8D0081, r8d0081Ids } from '../shared/social/npcR8d0081'

describe('NPC 体贴度', () => {
  it('每人都有体贴度记录', () => {
    for (const key of Object.keys(R8D0081)) {
      const v = r8d0081Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0081Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0081)[0]
    const v = r8d0081Of(key)!
    v.text = '污染'
    expect(r8d0081Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0081Of(bad)).toBeNull()
      expect(r8d0081Line(bad)).toBe('')
      expect(r8d0081Level(bad)).toBe(0)
      expect(isR8D0081(bad)).toBe(false)
    }
  })

  it('r8d0081Ids 与表键一致', () => {
    expect(r8d0081Ids()).toEqual(Object.keys(R8D0081))
  })

  it('r8d0081Level / isR8D0081 一致', () => {
    for (const key of Object.keys(R8D0081)) expect(r8d0081Level(key)).toBe(r8d0081Of(key)!.level)
    const hit = Object.keys(R8D0081).find((k) => r8d0081Level(k) >= 1)!
    expect(isR8D0081(hit)).toBe(true)
    expect(isR8D0081('nope')).toBe(false)
  })

  it('r8d0081Line 含文字', () => {
    const key = Object.keys(R8D0081)[0]
    expect(r8d0081Line(key)).toContain(r8d0081Of(key)!.text)
  })
})
