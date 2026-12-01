import { describe, it, expect } from 'vitest'
import { R8D2534, r8d2534Of, r8d2534Line, r8d2534Level, isR8D2534, r8d2534Ids } from '../shared/social/npcR8d2534'

describe('NPC 乐观锐', () => {
  it('每人都有乐观锐记录', () => {
    for (const key of Object.keys(R8D2534)) {
      const v = r8d2534Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2534Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2534)[0]
    const v = r8d2534Of(key)!
    v.text = '污染'
    expect(r8d2534Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2534Of(bad)).toBeNull()
      expect(r8d2534Line(bad)).toBe('')
      expect(r8d2534Level(bad)).toBe(0)
      expect(isR8D2534(bad)).toBe(false)
    }
  })

  it('r8d2534Ids 与表键一致', () => {
    expect(r8d2534Ids()).toEqual(Object.keys(R8D2534))
  })

  it('r8d2534Level / isR8D2534 一致', () => {
    for (const key of Object.keys(R8D2534)) expect(r8d2534Level(key)).toBe(r8d2534Of(key)!.level)
    const hit = Object.keys(R8D2534).find((k) => r8d2534Level(k) >= 4)!
    expect(isR8D2534(hit)).toBe(true)
    expect(isR8D2534('nope')).toBe(false)
  })

  it('r8d2534Line 含文字', () => {
    const key = Object.keys(R8D2534)[0]
    expect(r8d2534Line(key)).toContain(r8d2534Of(key)!.text)
  })
})
