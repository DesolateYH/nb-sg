import { describe, it, expect } from 'vitest'
import { R8D1180, r8d1180Of, r8d1180Line, r8d1180Level, isR8D1180, r8d1180Ids } from '../shared/social/npcR8d1180'

describe('NPC 温柔情', () => {
  it('每人都有温柔情记录', () => {
    for (const key of Object.keys(R8D1180)) {
      const v = r8d1180Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1180Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1180)[0]
    const v = r8d1180Of(key)!
    v.text = '污染'
    expect(r8d1180Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1180Of(bad)).toBeNull()
      expect(r8d1180Line(bad)).toBe('')
      expect(r8d1180Level(bad)).toBe(0)
      expect(isR8D1180(bad)).toBe(false)
    }
  })

  it('r8d1180Ids 与表键一致', () => {
    expect(r8d1180Ids()).toEqual(Object.keys(R8D1180))
  })

  it('r8d1180Level / isR8D1180 一致', () => {
    for (const key of Object.keys(R8D1180)) expect(r8d1180Level(key)).toBe(r8d1180Of(key)!.level)
    const hit = Object.keys(R8D1180).find((k) => r8d1180Level(k) >= 5)!
    expect(isR8D1180(hit)).toBe(true)
    expect(isR8D1180('nope')).toBe(false)
  })

  it('r8d1180Line 含文字', () => {
    const key = Object.keys(R8D1180)[0]
    expect(r8d1180Line(key)).toContain(r8d1180Of(key)!.text)
  })
})
