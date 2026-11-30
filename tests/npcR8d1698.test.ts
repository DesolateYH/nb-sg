import { describe, it, expect } from 'vitest'
import { R8D1698, r8d1698Of, r8d1698Line, r8d1698Level, isR8D1698, r8d1698Ids } from '../shared/social/npcR8d1698'

describe('NPC 毅力识', () => {
  it('每人都有毅力识记录', () => {
    for (const key of Object.keys(R8D1698)) {
      const v = r8d1698Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1698Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1698)[0]
    const v = r8d1698Of(key)!
    v.text = '污染'
    expect(r8d1698Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1698Of(bad)).toBeNull()
      expect(r8d1698Line(bad)).toBe('')
      expect(r8d1698Level(bad)).toBe(0)
      expect(isR8D1698(bad)).toBe(false)
    }
  })

  it('r8d1698Ids 与表键一致', () => {
    expect(r8d1698Ids()).toEqual(Object.keys(R8D1698))
  })

  it('r8d1698Level / isR8D1698 一致', () => {
    for (const key of Object.keys(R8D1698)) expect(r8d1698Level(key)).toBe(r8d1698Of(key)!.level)
    const hit = Object.keys(R8D1698).find((k) => r8d1698Level(k) >= 3)!
    expect(isR8D1698(hit)).toBe(true)
    expect(isR8D1698('nope')).toBe(false)
  })

  it('r8d1698Line 含文字', () => {
    const key = Object.keys(R8D1698)[0]
    expect(r8d1698Line(key)).toContain(r8d1698Of(key)!.text)
  })
})
