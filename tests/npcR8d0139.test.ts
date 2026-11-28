import { describe, it, expect } from 'vitest'
import { R8D0139, r8d0139Of, r8d0139Line, r8d0139Level, isR8D0139, r8d0139Ids } from '../shared/social/npcR8d0139'

describe('NPC 温和感', () => {
  it('每人都有温和感记录', () => {
    for (const key of Object.keys(R8D0139)) {
      const v = r8d0139Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0139Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0139)[0]
    const v = r8d0139Of(key)!
    v.text = '污染'
    expect(r8d0139Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0139Of(bad)).toBeNull()
      expect(r8d0139Line(bad)).toBe('')
      expect(r8d0139Level(bad)).toBe(0)
      expect(isR8D0139(bad)).toBe(false)
    }
  })

  it('r8d0139Ids 与表键一致', () => {
    expect(r8d0139Ids()).toEqual(Object.keys(R8D0139))
  })

  it('r8d0139Level / isR8D0139 一致', () => {
    for (const key of Object.keys(R8D0139)) expect(r8d0139Level(key)).toBe(r8d0139Of(key)!.level)
    const hit = Object.keys(R8D0139).find((k) => r8d0139Level(k) >= 4)!
    expect(isR8D0139(hit)).toBe(true)
    expect(isR8D0139('nope')).toBe(false)
  })

  it('r8d0139Line 含文字', () => {
    const key = Object.keys(R8D0139)[0]
    expect(r8d0139Line(key)).toContain(r8d0139Of(key)!.text)
  })
})
