import { describe, it, expect } from 'vitest'
import { R8D2081, r8d2081Of, r8d2081Line, r8d2081Level, isR8D2081, r8d2081Ids } from '../shared/social/npcR8d2081'

describe('NPC 体贴风', () => {
  it('每人都有体贴风记录', () => {
    for (const key of Object.keys(R8D2081)) {
      const v = r8d2081Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2081Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2081)[0]
    const v = r8d2081Of(key)!
    v.text = '污染'
    expect(r8d2081Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2081Of(bad)).toBeNull()
      expect(r8d2081Line(bad)).toBe('')
      expect(r8d2081Level(bad)).toBe(0)
      expect(isR8D2081(bad)).toBe(false)
    }
  })

  it('r8d2081Ids 与表键一致', () => {
    expect(r8d2081Ids()).toEqual(Object.keys(R8D2081))
  })

  it('r8d2081Level / isR8D2081 一致', () => {
    for (const key of Object.keys(R8D2081)) expect(r8d2081Level(key)).toBe(r8d2081Of(key)!.level)
    const hit = Object.keys(R8D2081).find((k) => r8d2081Level(k) >= 1)!
    expect(isR8D2081(hit)).toBe(true)
    expect(isR8D2081('nope')).toBe(false)
  })

  it('r8d2081Line 含文字', () => {
    const key = Object.keys(R8D2081)[0]
    expect(r8d2081Line(key)).toContain(r8d2081Of(key)!.text)
  })
})
