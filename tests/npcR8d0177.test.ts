import { describe, it, expect } from 'vitest'
import { R8D0177, r8d0177Of, r8d0177Line, r8d0177Level, isR8D0177, r8d0177Ids } from '../shared/social/npcR8d0177'

describe('NPC 坦率感', () => {
  it('每人都有坦率感记录', () => {
    for (const key of Object.keys(R8D0177)) {
      const v = r8d0177Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0177Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0177)[0]
    const v = r8d0177Of(key)!
    v.text = '污染'
    expect(r8d0177Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0177Of(bad)).toBeNull()
      expect(r8d0177Line(bad)).toBe('')
      expect(r8d0177Level(bad)).toBe(0)
      expect(isR8D0177(bad)).toBe(false)
    }
  })

  it('r8d0177Ids 与表键一致', () => {
    expect(r8d0177Ids()).toEqual(Object.keys(R8D0177))
  })

  it('r8d0177Level / isR8D0177 一致', () => {
    for (const key of Object.keys(R8D0177)) expect(r8d0177Level(key)).toBe(r8d0177Of(key)!.level)
    const hit = Object.keys(R8D0177).find((k) => r8d0177Level(k) >= 2)!
    expect(isR8D0177(hit)).toBe(true)
    expect(isR8D0177('nope')).toBe(false)
  })

  it('r8d0177Line 含文字', () => {
    const key = Object.keys(R8D0177)[0]
    expect(r8d0177Line(key)).toContain(r8d0177Of(key)!.text)
  })
})
