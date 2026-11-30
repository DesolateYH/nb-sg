import { describe, it, expect } from 'vitest'
import { R8D1702, r8d1702Of, r8d1702Line, r8d1702Level, isR8D1702, r8d1702Ids } from '../shared/social/npcR8d1702'

describe('NPC 睿智品', () => {
  it('每人都有睿智品记录', () => {
    for (const key of Object.keys(R8D1702)) {
      const v = r8d1702Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1702Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1702)[0]
    const v = r8d1702Of(key)!
    v.text = '污染'
    expect(r8d1702Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1702Of(bad)).toBeNull()
      expect(r8d1702Line(bad)).toBe('')
      expect(r8d1702Level(bad)).toBe(0)
      expect(isR8D1702(bad)).toBe(false)
    }
  })

  it('r8d1702Ids 与表键一致', () => {
    expect(r8d1702Ids()).toEqual(Object.keys(R8D1702))
  })

  it('r8d1702Level / isR8D1702 一致', () => {
    for (const key of Object.keys(R8D1702)) expect(r8d1702Level(key)).toBe(r8d1702Of(key)!.level)
    const hit = Object.keys(R8D1702).find((k) => r8d1702Level(k) >= 2)!
    expect(isR8D1702(hit)).toBe(true)
    expect(isR8D1702('nope')).toBe(false)
  })

  it('r8d1702Line 含文字', () => {
    const key = Object.keys(R8D1702)[0]
    expect(r8d1702Line(key)).toContain(r8d1702Of(key)!.text)
  })
})
