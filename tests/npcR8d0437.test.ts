import { describe, it, expect } from 'vitest'
import { R8D0437, r8d0437Of, r8d0437Line, r8d0437Level, isR8D0437, r8d0437Ids } from '../shared/social/npcR8d0437'

describe('NPC 宽容气', () => {
  it('每人都有宽容气记录', () => {
    for (const key of Object.keys(R8D0437)) {
      const v = r8d0437Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0437Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0437)[0]
    const v = r8d0437Of(key)!
    v.text = '污染'
    expect(r8d0437Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0437Of(bad)).toBeNull()
      expect(r8d0437Line(bad)).toBe('')
      expect(r8d0437Level(bad)).toBe(0)
      expect(isR8D0437(bad)).toBe(false)
    }
  })

  it('r8d0437Ids 与表键一致', () => {
    expect(r8d0437Ids()).toEqual(Object.keys(R8D0437))
  })

  it('r8d0437Level / isR8D0437 一致', () => {
    for (const key of Object.keys(R8D0437)) expect(r8d0437Level(key)).toBe(r8d0437Of(key)!.level)
    const hit = Object.keys(R8D0437).find((k) => r8d0437Level(k) >= 2)!
    expect(isR8D0437(hit)).toBe(true)
    expect(isR8D0437('nope')).toBe(false)
  })

  it('r8d0437Line 含文字', () => {
    const key = Object.keys(R8D0437)[0]
    expect(r8d0437Line(key)).toContain(r8d0437Of(key)!.text)
  })
})
