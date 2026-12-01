import { describe, it, expect } from 'vitest'
import { R8D2177, r8d2177Of, r8d2177Line, r8d2177Level, isR8D2177, r8d2177Ids } from '../shared/social/npcR8d2177'

describe('NPC 坦率姿', () => {
  it('每人都有坦率姿记录', () => {
    for (const key of Object.keys(R8D2177)) {
      const v = r8d2177Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2177Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2177)[0]
    const v = r8d2177Of(key)!
    v.text = '污染'
    expect(r8d2177Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2177Of(bad)).toBeNull()
      expect(r8d2177Line(bad)).toBe('')
      expect(r8d2177Level(bad)).toBe(0)
      expect(isR8D2177(bad)).toBe(false)
    }
  })

  it('r8d2177Ids 与表键一致', () => {
    expect(r8d2177Ids()).toEqual(Object.keys(R8D2177))
  })

  it('r8d2177Level / isR8D2177 一致', () => {
    for (const key of Object.keys(R8D2177)) expect(r8d2177Level(key)).toBe(r8d2177Of(key)!.level)
    const hit = Object.keys(R8D2177).find((k) => r8d2177Level(k) >= 2)!
    expect(isR8D2177(hit)).toBe(true)
    expect(isR8D2177('nope')).toBe(false)
  })

  it('r8d2177Line 含文字', () => {
    const key = Object.keys(R8D2177)[0]
    expect(r8d2177Line(key)).toContain(r8d2177Of(key)!.text)
  })
})
