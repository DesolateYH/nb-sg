import { describe, it, expect } from 'vitest'
import { R8D1771, r8d1771Of, r8d1771Line, r8d1771Level, isR8D1771, r8d1771Ids } from '../shared/social/npcR8d1771'

describe('NPC 大胆品', () => {
  it('每人都有大胆品记录', () => {
    for (const key of Object.keys(R8D1771)) {
      const v = r8d1771Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1771Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1771)[0]
    const v = r8d1771Of(key)!
    v.text = '污染'
    expect(r8d1771Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1771Of(bad)).toBeNull()
      expect(r8d1771Line(bad)).toBe('')
      expect(r8d1771Level(bad)).toBe(0)
      expect(isR8D1771(bad)).toBe(false)
    }
  })

  it('r8d1771Ids 与表键一致', () => {
    expect(r8d1771Ids()).toEqual(Object.keys(R8D1771))
  })

  it('r8d1771Level / isR8D1771 一致', () => {
    for (const key of Object.keys(R8D1771)) expect(r8d1771Level(key)).toBe(r8d1771Of(key)!.level)
    const hit = Object.keys(R8D1771).find((k) => r8d1771Level(k) >= 1)!
    expect(isR8D1771(hit)).toBe(true)
    expect(isR8D1771('nope')).toBe(false)
  })

  it('r8d1771Line 含文字', () => {
    const key = Object.keys(R8D1771)[0]
    expect(r8d1771Line(key)).toContain(r8d1771Of(key)!.text)
  })
})
