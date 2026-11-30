import { describe, it, expect } from 'vitest'
import { R8D1129, r8d1129Of, r8d1129Line, r8d1129Level, isR8D1129, r8d1129Ids } from '../shared/social/npcR8d1129'

describe('NPC 忠厚情', () => {
  it('每人都有忠厚情记录', () => {
    for (const key of Object.keys(R8D1129)) {
      const v = r8d1129Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1129Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1129)[0]
    const v = r8d1129Of(key)!
    v.text = '污染'
    expect(r8d1129Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1129Of(bad)).toBeNull()
      expect(r8d1129Line(bad)).toBe('')
      expect(r8d1129Level(bad)).toBe(0)
      expect(isR8D1129(bad)).toBe(false)
    }
  })

  it('r8d1129Ids 与表键一致', () => {
    expect(r8d1129Ids()).toEqual(Object.keys(R8D1129))
  })

  it('r8d1129Level / isR8D1129 一致', () => {
    for (const key of Object.keys(R8D1129)) expect(r8d1129Level(key)).toBe(r8d1129Of(key)!.level)
    const hit = Object.keys(R8D1129).find((k) => r8d1129Level(k) >= 4)!
    expect(isR8D1129(hit)).toBe(true)
    expect(isR8D1129('nope')).toBe(false)
  })

  it('r8d1129Line 含文字', () => {
    const key = Object.keys(R8D1129)[0]
    expect(r8d1129Line(key)).toContain(r8d1129Of(key)!.text)
  })
})
