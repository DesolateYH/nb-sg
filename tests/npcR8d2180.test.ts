import { describe, it, expect } from 'vitest'
import { R8D2180, r8d2180Of, r8d2180Line, r8d2180Level, isR8D2180, r8d2180Ids } from '../shared/social/npcR8d2180'

describe('NPC 温柔姿', () => {
  it('每人都有温柔姿记录', () => {
    for (const key of Object.keys(R8D2180)) {
      const v = r8d2180Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2180Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2180)[0]
    const v = r8d2180Of(key)!
    v.text = '污染'
    expect(r8d2180Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2180Of(bad)).toBeNull()
      expect(r8d2180Line(bad)).toBe('')
      expect(r8d2180Level(bad)).toBe(0)
      expect(isR8D2180(bad)).toBe(false)
    }
  })

  it('r8d2180Ids 与表键一致', () => {
    expect(r8d2180Ids()).toEqual(Object.keys(R8D2180))
  })

  it('r8d2180Level / isR8D2180 一致', () => {
    for (const key of Object.keys(R8D2180)) expect(r8d2180Level(key)).toBe(r8d2180Of(key)!.level)
    const hit = Object.keys(R8D2180).find((k) => r8d2180Level(k) >= 5)!
    expect(isR8D2180(hit)).toBe(true)
    expect(isR8D2180('nope')).toBe(false)
  })

  it('r8d2180Line 含文字', () => {
    const key = Object.keys(R8D2180)[0]
    expect(r8d2180Line(key)).toContain(r8d2180Of(key)!.text)
  })
})
