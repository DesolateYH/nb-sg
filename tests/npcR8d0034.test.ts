import { describe, it, expect } from 'vitest'
import { R8D0034, r8d0034Of, r8d0034Line, r8d0034Level, isR8D0034, r8d0034Ids } from '../shared/social/npcR8d0034'

describe('NPC 乐观度', () => {
  it('每人都有乐观度记录', () => {
    for (const key of Object.keys(R8D0034)) {
      const v = r8d0034Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0034Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0034)[0]
    const v = r8d0034Of(key)!
    v.text = '污染'
    expect(r8d0034Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0034Of(bad)).toBeNull()
      expect(r8d0034Line(bad)).toBe('')
      expect(r8d0034Level(bad)).toBe(0)
      expect(isR8D0034(bad)).toBe(false)
    }
  })

  it('r8d0034Ids 与表键一致', () => {
    expect(r8d0034Ids()).toEqual(Object.keys(R8D0034))
  })

  it('r8d0034Level / isR8D0034 一致', () => {
    for (const key of Object.keys(R8D0034)) expect(r8d0034Level(key)).toBe(r8d0034Of(key)!.level)
    const hit = Object.keys(R8D0034).find((k) => r8d0034Level(k) >= 4)!
    expect(isR8D0034(hit)).toBe(true)
    expect(isR8D0034('nope')).toBe(false)
  })

  it('r8d0034Line 含文字', () => {
    const key = Object.keys(R8D0034)[0]
    expect(r8d0034Line(key)).toContain(r8d0034Of(key)!.text)
  })
})
