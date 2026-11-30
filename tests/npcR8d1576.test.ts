import { describe, it, expect } from 'vitest'
import { R8D1576, r8d1576Of, r8d1576Line, r8d1576Level, isR8D1576, r8d1576Ids } from '../shared/social/npcR8d1576'

describe('NPC 直率见', () => {
  it('每人都有直率见记录', () => {
    for (const key of Object.keys(R8D1576)) {
      const v = r8d1576Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1576Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1576)[0]
    const v = r8d1576Of(key)!
    v.text = '污染'
    expect(r8d1576Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1576Of(bad)).toBeNull()
      expect(r8d1576Line(bad)).toBe('')
      expect(r8d1576Level(bad)).toBe(0)
      expect(isR8D1576(bad)).toBe(false)
    }
  })

  it('r8d1576Ids 与表键一致', () => {
    expect(r8d1576Ids()).toEqual(Object.keys(R8D1576))
  })

  it('r8d1576Level / isR8D1576 一致', () => {
    for (const key of Object.keys(R8D1576)) expect(r8d1576Level(key)).toBe(r8d1576Of(key)!.level)
    const hit = Object.keys(R8D1576).find((k) => r8d1576Level(k) >= 1)!
    expect(isR8D1576(hit)).toBe(true)
    expect(isR8D1576('nope')).toBe(false)
  })

  it('r8d1576Line 含文字', () => {
    const key = Object.keys(R8D1576)[0]
    expect(r8d1576Line(key)).toContain(r8d1576Of(key)!.text)
  })
})
