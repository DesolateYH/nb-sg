import { describe, it, expect } from 'vitest'
import { R8D0702, r8d0702Of, r8d0702Line, r8d0702Level, isR8D0702, r8d0702Ids } from '../shared/social/npcR8d0702'

describe('NPC 睿智骨', () => {
  it('每人都有睿智骨记录', () => {
    for (const key of Object.keys(R8D0702)) {
      const v = r8d0702Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0702Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0702)[0]
    const v = r8d0702Of(key)!
    v.text = '污染'
    expect(r8d0702Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0702Of(bad)).toBeNull()
      expect(r8d0702Line(bad)).toBe('')
      expect(r8d0702Level(bad)).toBe(0)
      expect(isR8D0702(bad)).toBe(false)
    }
  })

  it('r8d0702Ids 与表键一致', () => {
    expect(r8d0702Ids()).toEqual(Object.keys(R8D0702))
  })

  it('r8d0702Level / isR8D0702 一致', () => {
    for (const key of Object.keys(R8D0702)) expect(r8d0702Level(key)).toBe(r8d0702Of(key)!.level)
    const hit = Object.keys(R8D0702).find((k) => r8d0702Level(k) >= 2)!
    expect(isR8D0702(hit)).toBe(true)
    expect(isR8D0702('nope')).toBe(false)
  })

  it('r8d0702Line 含文字', () => {
    const key = Object.keys(R8D0702)[0]
    expect(r8d0702Line(key)).toContain(r8d0702Of(key)!.text)
  })
})
