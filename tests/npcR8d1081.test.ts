import { describe, it, expect } from 'vitest'
import { R8D1081, r8d1081Of, r8d1081Line, r8d1081Level, isR8D1081, r8d1081Ids } from '../shared/social/npcR8d1081'

describe('NPC 体贴志', () => {
  it('每人都有体贴志记录', () => {
    for (const key of Object.keys(R8D1081)) {
      const v = r8d1081Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1081Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1081)[0]
    const v = r8d1081Of(key)!
    v.text = '污染'
    expect(r8d1081Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1081Of(bad)).toBeNull()
      expect(r8d1081Line(bad)).toBe('')
      expect(r8d1081Level(bad)).toBe(0)
      expect(isR8D1081(bad)).toBe(false)
    }
  })

  it('r8d1081Ids 与表键一致', () => {
    expect(r8d1081Ids()).toEqual(Object.keys(R8D1081))
  })

  it('r8d1081Level / isR8D1081 一致', () => {
    for (const key of Object.keys(R8D1081)) expect(r8d1081Level(key)).toBe(r8d1081Of(key)!.level)
    const hit = Object.keys(R8D1081).find((k) => r8d1081Level(k) >= 1)!
    expect(isR8D1081(hit)).toBe(true)
    expect(isR8D1081('nope')).toBe(false)
  })

  it('r8d1081Line 含文字', () => {
    const key = Object.keys(R8D1081)[0]
    expect(r8d1081Line(key)).toContain(r8d1081Of(key)!.text)
  })
})
