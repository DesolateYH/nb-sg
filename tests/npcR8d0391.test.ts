import { describe, it, expect } from 'vitest'
import { R8D0391, r8d0391Of, r8d0391Line, r8d0391Level, isR8D0391, r8d0391Ids } from '../shared/social/npcR8d0391'

describe('NPC 负责心', () => {
  it('每人都有负责心记录', () => {
    for (const key of Object.keys(R8D0391)) {
      const v = r8d0391Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0391Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0391)[0]
    const v = r8d0391Of(key)!
    v.text = '污染'
    expect(r8d0391Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0391Of(bad)).toBeNull()
      expect(r8d0391Line(bad)).toBe('')
      expect(r8d0391Level(bad)).toBe(0)
      expect(isR8D0391(bad)).toBe(false)
    }
  })

  it('r8d0391Ids 与表键一致', () => {
    expect(r8d0391Ids()).toEqual(Object.keys(R8D0391))
  })

  it('r8d0391Level / isR8D0391 一致', () => {
    for (const key of Object.keys(R8D0391)) expect(r8d0391Level(key)).toBe(r8d0391Of(key)!.level)
    const hit = Object.keys(R8D0391).find((k) => r8d0391Level(k) >= 1)!
    expect(isR8D0391(hit)).toBe(true)
    expect(isR8D0391('nope')).toBe(false)
  })

  it('r8d0391Line 含文字', () => {
    const key = Object.keys(R8D0391)[0]
    expect(r8d0391Line(key)).toContain(r8d0391Of(key)!.text)
  })
})
