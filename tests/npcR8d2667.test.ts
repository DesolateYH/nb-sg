import { describe, it, expect } from 'vitest'
import { R8D2667, r8d2667Of, r8d2667Line, r8d2667Level, isR8D2667, r8d2667Ids } from '../shared/social/npcR8d2667'

describe('NPC 自立韧', () => {
  it('每人都有自立韧记录', () => {
    for (const key of Object.keys(R8D2667)) {
      const v = r8d2667Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2667Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2667)[0]
    const v = r8d2667Of(key)!
    v.text = '污染'
    expect(r8d2667Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2667Of(bad)).toBeNull()
      expect(r8d2667Line(bad)).toBe('')
      expect(r8d2667Level(bad)).toBe(0)
      expect(isR8D2667(bad)).toBe(false)
    }
  })

  it('r8d2667Ids 与表键一致', () => {
    expect(r8d2667Ids()).toEqual(Object.keys(R8D2667))
  })

  it('r8d2667Level / isR8D2667 一致', () => {
    for (const key of Object.keys(R8D2667)) expect(r8d2667Level(key)).toBe(r8d2667Of(key)!.level)
    const hit = Object.keys(R8D2667).find((k) => r8d2667Level(k) >= 2)!
    expect(isR8D2667(hit)).toBe(true)
    expect(isR8D2667('nope')).toBe(false)
  })

  it('r8d2667Line 含文字', () => {
    const key = Object.keys(R8D2667)[0]
    expect(r8d2667Line(key)).toContain(r8d2667Of(key)!.text)
  })
})
