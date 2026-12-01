import { describe, it, expect } from 'vitest'
import { R8D2702, r8d2702Of, r8d2702Line, r8d2702Level, isR8D2702, r8d2702Ids } from '../shared/social/npcR8d2702'

describe('NPC 睿智朗', () => {
  it('每人都有睿智朗记录', () => {
    for (const key of Object.keys(R8D2702)) {
      const v = r8d2702Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2702Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2702)[0]
    const v = r8d2702Of(key)!
    v.text = '污染'
    expect(r8d2702Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2702Of(bad)).toBeNull()
      expect(r8d2702Line(bad)).toBe('')
      expect(r8d2702Level(bad)).toBe(0)
      expect(isR8D2702(bad)).toBe(false)
    }
  })

  it('r8d2702Ids 与表键一致', () => {
    expect(r8d2702Ids()).toEqual(Object.keys(R8D2702))
  })

  it('r8d2702Level / isR8D2702 一致', () => {
    for (const key of Object.keys(R8D2702)) expect(r8d2702Level(key)).toBe(r8d2702Of(key)!.level)
    const hit = Object.keys(R8D2702).find((k) => r8d2702Level(k) >= 2)!
    expect(isR8D2702(hit)).toBe(true)
    expect(isR8D2702('nope')).toBe(false)
  })

  it('r8d2702Line 含文字', () => {
    const key = Object.keys(R8D2702)[0]
    expect(r8d2702Line(key)).toContain(r8d2702Of(key)!.text)
  })
})
