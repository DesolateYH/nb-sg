import { describe, it, expect } from 'vitest'
import { R8D2129, r8d2129Of, r8d2129Line, r8d2129Level, isR8D2129, r8d2129Ids } from '../shared/social/npcR8d2129'

describe('NPC 忠厚姿', () => {
  it('每人都有忠厚姿记录', () => {
    for (const key of Object.keys(R8D2129)) {
      const v = r8d2129Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2129Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2129)[0]
    const v = r8d2129Of(key)!
    v.text = '污染'
    expect(r8d2129Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2129Of(bad)).toBeNull()
      expect(r8d2129Line(bad)).toBe('')
      expect(r8d2129Level(bad)).toBe(0)
      expect(isR8D2129(bad)).toBe(false)
    }
  })

  it('r8d2129Ids 与表键一致', () => {
    expect(r8d2129Ids()).toEqual(Object.keys(R8D2129))
  })

  it('r8d2129Level / isR8D2129 一致', () => {
    for (const key of Object.keys(R8D2129)) expect(r8d2129Level(key)).toBe(r8d2129Of(key)!.level)
    const hit = Object.keys(R8D2129).find((k) => r8d2129Level(k) >= 4)!
    expect(isR8D2129(hit)).toBe(true)
    expect(isR8D2129('nope')).toBe(false)
  })

  it('r8d2129Line 含文字', () => {
    const key = Object.keys(R8D2129)[0]
    expect(r8d2129Line(key)).toContain(r8d2129Of(key)!.text)
  })
})
