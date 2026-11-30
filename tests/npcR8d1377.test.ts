import { describe, it, expect } from 'vitest'
import { R8D1377, r8d1377Of, r8d1377Line, r8d1377Level, isR8D1377, r8d1377Ids } from '../shared/social/npcR8d1377'

describe('NPC 坦率念', () => {
  it('每人都有坦率念记录', () => {
    for (const key of Object.keys(R8D1377)) {
      const v = r8d1377Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1377Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1377)[0]
    const v = r8d1377Of(key)!
    v.text = '污染'
    expect(r8d1377Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1377Of(bad)).toBeNull()
      expect(r8d1377Line(bad)).toBe('')
      expect(r8d1377Level(bad)).toBe(0)
      expect(isR8D1377(bad)).toBe(false)
    }
  })

  it('r8d1377Ids 与表键一致', () => {
    expect(r8d1377Ids()).toEqual(Object.keys(R8D1377))
  })

  it('r8d1377Level / isR8D1377 一致', () => {
    for (const key of Object.keys(R8D1377)) expect(r8d1377Level(key)).toBe(r8d1377Of(key)!.level)
    const hit = Object.keys(R8D1377).find((k) => r8d1377Level(k) >= 2)!
    expect(isR8D1377(hit)).toBe(true)
    expect(isR8D1377('nope')).toBe(false)
  })

  it('r8d1377Line 含文字', () => {
    const key = Object.keys(R8D1377)[0]
    expect(r8d1377Line(key)).toContain(r8d1377Of(key)!.text)
  })
})
