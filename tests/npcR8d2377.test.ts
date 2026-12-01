import { describe, it, expect } from 'vitest'
import { R8D2377, r8d2377Of, r8d2377Line, r8d2377Level, isR8D2377, r8d2377Ids } from '../shared/social/npcR8d2377'

describe('NPC 坦率魂', () => {
  it('每人都有坦率魂记录', () => {
    for (const key of Object.keys(R8D2377)) {
      const v = r8d2377Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2377Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2377)[0]
    const v = r8d2377Of(key)!
    v.text = '污染'
    expect(r8d2377Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2377Of(bad)).toBeNull()
      expect(r8d2377Line(bad)).toBe('')
      expect(r8d2377Level(bad)).toBe(0)
      expect(isR8D2377(bad)).toBe(false)
    }
  })

  it('r8d2377Ids 与表键一致', () => {
    expect(r8d2377Ids()).toEqual(Object.keys(R8D2377))
  })

  it('r8d2377Level / isR8D2377 一致', () => {
    for (const key of Object.keys(R8D2377)) expect(r8d2377Level(key)).toBe(r8d2377Of(key)!.level)
    const hit = Object.keys(R8D2377).find((k) => r8d2377Level(k) >= 2)!
    expect(isR8D2377(hit)).toBe(true)
    expect(isR8D2377('nope')).toBe(false)
  })

  it('r8d2377Line 含文字', () => {
    const key = Object.keys(R8D2377)[0]
    expect(r8d2377Line(key)).toContain(r8d2377Of(key)!.text)
  })
})
