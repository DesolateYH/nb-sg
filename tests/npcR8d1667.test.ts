import { describe, it, expect } from 'vitest'
import { R8D1667, r8d1667Of, r8d1667Line, r8d1667Level, isR8D1667, r8d1667Ids } from '../shared/social/npcR8d1667'

describe('NPC 自立识', () => {
  it('每人都有自立识记录', () => {
    for (const key of Object.keys(R8D1667)) {
      const v = r8d1667Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1667Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1667)[0]
    const v = r8d1667Of(key)!
    v.text = '污染'
    expect(r8d1667Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1667Of(bad)).toBeNull()
      expect(r8d1667Line(bad)).toBe('')
      expect(r8d1667Level(bad)).toBe(0)
      expect(isR8D1667(bad)).toBe(false)
    }
  })

  it('r8d1667Ids 与表键一致', () => {
    expect(r8d1667Ids()).toEqual(Object.keys(R8D1667))
  })

  it('r8d1667Level / isR8D1667 一致', () => {
    for (const key of Object.keys(R8D1667)) expect(r8d1667Level(key)).toBe(r8d1667Of(key)!.level)
    const hit = Object.keys(R8D1667).find((k) => r8d1667Level(k) >= 2)!
    expect(isR8D1667(hit)).toBe(true)
    expect(isR8D1667('nope')).toBe(false)
  })

  it('r8d1667Line 含文字', () => {
    const key = Object.keys(R8D1667)[0]
    expect(r8d1667Line(key)).toContain(r8d1667Of(key)!.text)
  })
})
