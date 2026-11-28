import { describe, it, expect } from 'vitest'
import { R8D0129, r8d0129Of, r8d0129Line, r8d0129Level, isR8D0129, r8d0129Ids } from '../shared/social/npcR8d0129'

describe('NPC 忠厚感', () => {
  it('每人都有忠厚感记录', () => {
    for (const key of Object.keys(R8D0129)) {
      const v = r8d0129Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0129Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0129)[0]
    const v = r8d0129Of(key)!
    v.text = '污染'
    expect(r8d0129Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0129Of(bad)).toBeNull()
      expect(r8d0129Line(bad)).toBe('')
      expect(r8d0129Level(bad)).toBe(0)
      expect(isR8D0129(bad)).toBe(false)
    }
  })

  it('r8d0129Ids 与表键一致', () => {
    expect(r8d0129Ids()).toEqual(Object.keys(R8D0129))
  })

  it('r8d0129Level / isR8D0129 一致', () => {
    for (const key of Object.keys(R8D0129)) expect(r8d0129Level(key)).toBe(r8d0129Of(key)!.level)
    const hit = Object.keys(R8D0129).find((k) => r8d0129Level(k) >= 4)!
    expect(isR8D0129(hit)).toBe(true)
    expect(isR8D0129('nope')).toBe(false)
  })

  it('r8d0129Line 含文字', () => {
    const key = Object.keys(R8D0129)[0]
    expect(r8d0129Line(key)).toContain(r8d0129Of(key)!.text)
  })
})
