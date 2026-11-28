import { describe, it, expect } from 'vitest'
import { R8D0316, r8d0316Of, r8d0316Line, r8d0316Level, isR8D0316, r8d0316Ids } from '../shared/social/npcR8d0316'

describe('NPC 倔强心', () => {
  it('每人都有倔强心记录', () => {
    for (const key of Object.keys(R8D0316)) {
      const v = r8d0316Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0316Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0316)[0]
    const v = r8d0316Of(key)!
    v.text = '污染'
    expect(r8d0316Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0316Of(bad)).toBeNull()
      expect(r8d0316Line(bad)).toBe('')
      expect(r8d0316Level(bad)).toBe(0)
      expect(isR8D0316(bad)).toBe(false)
    }
  })

  it('r8d0316Ids 与表键一致', () => {
    expect(r8d0316Ids()).toEqual(Object.keys(R8D0316))
  })

  it('r8d0316Level / isR8D0316 一致', () => {
    for (const key of Object.keys(R8D0316)) expect(r8d0316Level(key)).toBe(r8d0316Of(key)!.level)
    const hit = Object.keys(R8D0316).find((k) => r8d0316Level(k) >= 1)!
    expect(isR8D0316(hit)).toBe(true)
    expect(isR8D0316('nope')).toBe(false)
  })

  it('r8d0316Line 含文字', () => {
    const key = Object.keys(R8D0316)[0]
    expect(r8d0316Line(key)).toContain(r8d0316Of(key)!.text)
  })
})
