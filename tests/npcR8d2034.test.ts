import { describe, it, expect } from 'vitest'
import { R8D2034, r8d2034Of, r8d2034Line, r8d2034Level, isR8D2034, r8d2034Ids } from '../shared/social/npcR8d2034'

describe('NPC 乐观风', () => {
  it('每人都有乐观风记录', () => {
    for (const key of Object.keys(R8D2034)) {
      const v = r8d2034Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2034Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2034)[0]
    const v = r8d2034Of(key)!
    v.text = '污染'
    expect(r8d2034Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2034Of(bad)).toBeNull()
      expect(r8d2034Line(bad)).toBe('')
      expect(r8d2034Level(bad)).toBe(0)
      expect(isR8D2034(bad)).toBe(false)
    }
  })

  it('r8d2034Ids 与表键一致', () => {
    expect(r8d2034Ids()).toEqual(Object.keys(R8D2034))
  })

  it('r8d2034Level / isR8D2034 一致', () => {
    for (const key of Object.keys(R8D2034)) expect(r8d2034Level(key)).toBe(r8d2034Of(key)!.level)
    const hit = Object.keys(R8D2034).find((k) => r8d2034Level(k) >= 4)!
    expect(isR8D2034(hit)).toBe(true)
    expect(isR8D2034('nope')).toBe(false)
  })

  it('r8d2034Line 含文字', () => {
    const key = Object.keys(R8D2034)[0]
    expect(r8d2034Line(key)).toContain(r8d2034Of(key)!.text)
  })
})
