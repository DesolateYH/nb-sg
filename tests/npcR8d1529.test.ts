import { describe, it, expect } from 'vitest'
import { R8D1529, r8d1529Of, r8d1529Line, r8d1529Level, isR8D1529, r8d1529Ids } from '../shared/social/npcR8d1529'

describe('NPC 忠厚见', () => {
  it('每人都有忠厚见记录', () => {
    for (const key of Object.keys(R8D1529)) {
      const v = r8d1529Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1529Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1529)[0]
    const v = r8d1529Of(key)!
    v.text = '污染'
    expect(r8d1529Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1529Of(bad)).toBeNull()
      expect(r8d1529Line(bad)).toBe('')
      expect(r8d1529Level(bad)).toBe(0)
      expect(isR8D1529(bad)).toBe(false)
    }
  })

  it('r8d1529Ids 与表键一致', () => {
    expect(r8d1529Ids()).toEqual(Object.keys(R8D1529))
  })

  it('r8d1529Level / isR8D1529 一致', () => {
    for (const key of Object.keys(R8D1529)) expect(r8d1529Level(key)).toBe(r8d1529Of(key)!.level)
    const hit = Object.keys(R8D1529).find((k) => r8d1529Level(k) >= 4)!
    expect(isR8D1529(hit)).toBe(true)
    expect(isR8D1529('nope')).toBe(false)
  })

  it('r8d1529Line 含文字', () => {
    const key = Object.keys(R8D1529)[0]
    expect(r8d1529Line(key)).toContain(r8d1529Of(key)!.text)
  })
})
