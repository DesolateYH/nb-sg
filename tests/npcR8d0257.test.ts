import { describe, it, expect } from 'vitest'
import { R8D0257, r8d0257Of, r8d0257Line, r8d0257Level, isR8D0257, r8d0257Ids } from '../shared/social/npcR8d0257'

describe('NPC 慈悲性', () => {
  it('每人都有慈悲性记录', () => {
    for (const key of Object.keys(R8D0257)) {
      const v = r8d0257Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0257Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0257)[0]
    const v = r8d0257Of(key)!
    v.text = '污染'
    expect(r8d0257Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0257Of(bad)).toBeNull()
      expect(r8d0257Line(bad)).toBe('')
      expect(r8d0257Level(bad)).toBe(0)
      expect(isR8D0257(bad)).toBe(false)
    }
  })

  it('r8d0257Ids 与表键一致', () => {
    expect(r8d0257Ids()).toEqual(Object.keys(R8D0257))
  })

  it('r8d0257Level / isR8D0257 一致', () => {
    for (const key of Object.keys(R8D0257)) expect(r8d0257Level(key)).toBe(r8d0257Of(key)!.level)
    const hit = Object.keys(R8D0257).find((k) => r8d0257Level(k) >= 2)!
    expect(isR8D0257(hit)).toBe(true)
    expect(isR8D0257('nope')).toBe(false)
  })

  it('r8d0257Line 含文字', () => {
    const key = Object.keys(R8D0257)[0]
    expect(r8d0257Line(key)).toContain(r8d0257Of(key)!.text)
  })
})
