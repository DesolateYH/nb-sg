import { describe, it, expect } from 'vitest'
import { R8D1539, r8d1539Of, r8d1539Line, r8d1539Level, isR8D1539, r8d1539Ids } from '../shared/social/npcR8d1539'

describe('NPC 温和见', () => {
  it('每人都有温和见记录', () => {
    for (const key of Object.keys(R8D1539)) {
      const v = r8d1539Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1539Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1539)[0]
    const v = r8d1539Of(key)!
    v.text = '污染'
    expect(r8d1539Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1539Of(bad)).toBeNull()
      expect(r8d1539Line(bad)).toBe('')
      expect(r8d1539Level(bad)).toBe(0)
      expect(isR8D1539(bad)).toBe(false)
    }
  })

  it('r8d1539Ids 与表键一致', () => {
    expect(r8d1539Ids()).toEqual(Object.keys(R8D1539))
  })

  it('r8d1539Level / isR8D1539 一致', () => {
    for (const key of Object.keys(R8D1539)) expect(r8d1539Level(key)).toBe(r8d1539Of(key)!.level)
    const hit = Object.keys(R8D1539).find((k) => r8d1539Level(k) >= 4)!
    expect(isR8D1539(hit)).toBe(true)
    expect(isR8D1539('nope')).toBe(false)
  })

  it('r8d1539Line 含文字', () => {
    const key = Object.keys(R8D1539)[0]
    expect(r8d1539Line(key)).toContain(r8d1539Of(key)!.text)
  })
})
