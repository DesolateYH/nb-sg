import { describe, it, expect } from 'vitest'
import { R8D1554, r8d1554Of, r8d1554Line, r8d1554Level, isR8D1554, r8d1554Ids } from '../shared/social/npcR8d1554'

describe('NPC 仗义见', () => {
  it('每人都有仗义见记录', () => {
    for (const key of Object.keys(R8D1554)) {
      const v = r8d1554Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1554Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1554)[0]
    const v = r8d1554Of(key)!
    v.text = '污染'
    expect(r8d1554Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1554Of(bad)).toBeNull()
      expect(r8d1554Line(bad)).toBe('')
      expect(r8d1554Level(bad)).toBe(0)
      expect(isR8D1554(bad)).toBe(false)
    }
  })

  it('r8d1554Ids 与表键一致', () => {
    expect(r8d1554Ids()).toEqual(Object.keys(R8D1554))
  })

  it('r8d1554Level / isR8D1554 一致', () => {
    for (const key of Object.keys(R8D1554)) expect(r8d1554Level(key)).toBe(r8d1554Of(key)!.level)
    const hit = Object.keys(R8D1554).find((k) => r8d1554Level(k) >= 4)!
    expect(isR8D1554(hit)).toBe(true)
    expect(isR8D1554('nope')).toBe(false)
  })

  it('r8d1554Line 含文字', () => {
    const key = Object.keys(R8D1554)[0]
    expect(r8d1554Line(key)).toContain(r8d1554Of(key)!.text)
  })
})
