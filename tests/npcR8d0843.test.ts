import { describe, it, expect } from 'vitest'
import { R8D0843, r8d0843Of, r8d0843Line, r8d0843Level, isR8D0843, r8d0843Ids } from '../shared/social/npcR8d0843'

describe('NPC 谨慎胆', () => {
  it('每人都有谨慎胆记录', () => {
    for (const key of Object.keys(R8D0843)) {
      const v = r8d0843Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0843Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0843)[0]
    const v = r8d0843Of(key)!
    v.text = '污染'
    expect(r8d0843Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0843Of(bad)).toBeNull()
      expect(r8d0843Line(bad)).toBe('')
      expect(r8d0843Level(bad)).toBe(0)
      expect(isR8D0843(bad)).toBe(false)
    }
  })

  it('r8d0843Ids 与表键一致', () => {
    expect(r8d0843Ids()).toEqual(Object.keys(R8D0843))
  })

  it('r8d0843Level / isR8D0843 一致', () => {
    for (const key of Object.keys(R8D0843)) expect(r8d0843Level(key)).toBe(r8d0843Of(key)!.level)
    const hit = Object.keys(R8D0843).find((k) => r8d0843Level(k) >= 3)!
    expect(isR8D0843(hit)).toBe(true)
    expect(isR8D0843('nope')).toBe(false)
  })

  it('r8d0843Line 含文字', () => {
    const key = Object.keys(R8D0843)[0]
    expect(r8d0843Line(key)).toContain(r8d0843Of(key)!.text)
  })
})
