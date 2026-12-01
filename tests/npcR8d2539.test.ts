import { describe, it, expect } from 'vitest'
import { R8D2539, r8d2539Of, r8d2539Line, r8d2539Level, isR8D2539, r8d2539Ids } from '../shared/social/npcR8d2539'

describe('NPC 温和锐', () => {
  it('每人都有温和锐记录', () => {
    for (const key of Object.keys(R8D2539)) {
      const v = r8d2539Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2539Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2539)[0]
    const v = r8d2539Of(key)!
    v.text = '污染'
    expect(r8d2539Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2539Of(bad)).toBeNull()
      expect(r8d2539Line(bad)).toBe('')
      expect(r8d2539Level(bad)).toBe(0)
      expect(isR8D2539(bad)).toBe(false)
    }
  })

  it('r8d2539Ids 与表键一致', () => {
    expect(r8d2539Ids()).toEqual(Object.keys(R8D2539))
  })

  it('r8d2539Level / isR8D2539 一致', () => {
    for (const key of Object.keys(R8D2539)) expect(r8d2539Level(key)).toBe(r8d2539Of(key)!.level)
    const hit = Object.keys(R8D2539).find((k) => r8d2539Level(k) >= 4)!
    expect(isR8D2539(hit)).toBe(true)
    expect(isR8D2539('nope')).toBe(false)
  })

  it('r8d2539Line 含文字', () => {
    const key = Object.keys(R8D2539)[0]
    expect(r8d2539Line(key)).toContain(r8d2539Of(key)!.text)
  })
})
