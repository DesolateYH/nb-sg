import { describe, it, expect } from 'vitest'
import { R8D0969, r8d0969Of, r8d0969Line, r8d0969Level, isR8D0969, r8d0969Ids } from '../shared/social/npcR8d0969'

describe('NPC 英勇锋', () => {
  it('每人都有英勇锋记录', () => {
    for (const key of Object.keys(R8D0969)) {
      const v = r8d0969Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0969Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0969)[0]
    const v = r8d0969Of(key)!
    v.text = '污染'
    expect(r8d0969Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0969Of(bad)).toBeNull()
      expect(r8d0969Line(bad)).toBe('')
      expect(r8d0969Level(bad)).toBe(0)
      expect(isR8D0969(bad)).toBe(false)
    }
  })

  it('r8d0969Ids 与表键一致', () => {
    expect(r8d0969Ids()).toEqual(Object.keys(R8D0969))
  })

  it('r8d0969Level / isR8D0969 一致', () => {
    for (const key of Object.keys(R8D0969)) expect(r8d0969Level(key)).toBe(r8d0969Of(key)!.level)
    const hit = Object.keys(R8D0969).find((k) => r8d0969Level(k) >= 4)!
    expect(isR8D0969(hit)).toBe(true)
    expect(isR8D0969('nope')).toBe(false)
  })

  it('r8d0969Line 含文字', () => {
    const key = Object.keys(R8D0969)[0]
    expect(r8d0969Line(key)).toContain(r8d0969Of(key)!.text)
  })
})
