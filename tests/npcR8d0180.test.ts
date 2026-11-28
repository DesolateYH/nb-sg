import { describe, it, expect } from 'vitest'
import { R8D0180, r8d0180Of, r8d0180Line, r8d0180Level, isR8D0180, r8d0180Ids } from '../shared/social/npcR8d0180'

describe('NPC 温柔感', () => {
  it('每人都有温柔感记录', () => {
    for (const key of Object.keys(R8D0180)) {
      const v = r8d0180Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0180Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0180)[0]
    const v = r8d0180Of(key)!
    v.text = '污染'
    expect(r8d0180Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0180Of(bad)).toBeNull()
      expect(r8d0180Line(bad)).toBe('')
      expect(r8d0180Level(bad)).toBe(0)
      expect(isR8D0180(bad)).toBe(false)
    }
  })

  it('r8d0180Ids 与表键一致', () => {
    expect(r8d0180Ids()).toEqual(Object.keys(R8D0180))
  })

  it('r8d0180Level / isR8D0180 一致', () => {
    for (const key of Object.keys(R8D0180)) expect(r8d0180Level(key)).toBe(r8d0180Of(key)!.level)
    const hit = Object.keys(R8D0180).find((k) => r8d0180Level(k) >= 5)!
    expect(isR8D0180(hit)).toBe(true)
    expect(isR8D0180('nope')).toBe(false)
  })

  it('r8d0180Line 含文字', () => {
    const key = Object.keys(R8D0180)[0]
    expect(r8d0180Line(key)).toContain(r8d0180Of(key)!.text)
  })
})
