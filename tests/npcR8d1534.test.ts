import { describe, it, expect } from 'vitest'
import { R8D1534, r8d1534Of, r8d1534Line, r8d1534Level, isR8D1534, r8d1534Ids } from '../shared/social/npcR8d1534'

describe('NPC 乐观见', () => {
  it('每人都有乐观见记录', () => {
    for (const key of Object.keys(R8D1534)) {
      const v = r8d1534Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1534Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1534)[0]
    const v = r8d1534Of(key)!
    v.text = '污染'
    expect(r8d1534Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1534Of(bad)).toBeNull()
      expect(r8d1534Line(bad)).toBe('')
      expect(r8d1534Level(bad)).toBe(0)
      expect(isR8D1534(bad)).toBe(false)
    }
  })

  it('r8d1534Ids 与表键一致', () => {
    expect(r8d1534Ids()).toEqual(Object.keys(R8D1534))
  })

  it('r8d1534Level / isR8D1534 一致', () => {
    for (const key of Object.keys(R8D1534)) expect(r8d1534Level(key)).toBe(r8d1534Of(key)!.level)
    const hit = Object.keys(R8D1534).find((k) => r8d1534Level(k) >= 4)!
    expect(isR8D1534(hit)).toBe(true)
    expect(isR8D1534('nope')).toBe(false)
  })

  it('r8d1534Line 含文字', () => {
    const key = Object.keys(R8D1534)[0]
    expect(r8d1534Line(key)).toContain(r8d1534Of(key)!.text)
  })
})
