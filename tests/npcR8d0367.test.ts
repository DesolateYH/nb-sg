import { describe, it, expect } from 'vitest'
import { R8D0367, r8d0367Of, r8d0367Line, r8d0367Level, isR8D0367, r8d0367Ids } from '../shared/social/npcR8d0367'

describe('NPC 自立心', () => {
  it('每人都有自立心记录', () => {
    for (const key of Object.keys(R8D0367)) {
      const v = r8d0367Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0367Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0367)[0]
    const v = r8d0367Of(key)!
    v.text = '污染'
    expect(r8d0367Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0367Of(bad)).toBeNull()
      expect(r8d0367Line(bad)).toBe('')
      expect(r8d0367Level(bad)).toBe(0)
      expect(isR8D0367(bad)).toBe(false)
    }
  })

  it('r8d0367Ids 与表键一致', () => {
    expect(r8d0367Ids()).toEqual(Object.keys(R8D0367))
  })

  it('r8d0367Level / isR8D0367 一致', () => {
    for (const key of Object.keys(R8D0367)) expect(r8d0367Level(key)).toBe(r8d0367Of(key)!.level)
    const hit = Object.keys(R8D0367).find((k) => r8d0367Level(k) >= 2)!
    expect(isR8D0367(hit)).toBe(true)
    expect(isR8D0367('nope')).toBe(false)
  })

  it('r8d0367Line 含文字', () => {
    const key = Object.keys(R8D0367)[0]
    expect(r8d0367Line(key)).toContain(r8d0367Of(key)!.text)
  })
})
