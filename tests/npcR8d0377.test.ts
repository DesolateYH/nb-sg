import { describe, it, expect } from 'vitest'
import { R8D0377, r8d0377Of, r8d0377Line, r8d0377Level, isR8D0377, r8d0377Ids } from '../shared/social/npcR8d0377'

describe('NPC 坦率心', () => {
  it('每人都有坦率心记录', () => {
    for (const key of Object.keys(R8D0377)) {
      const v = r8d0377Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0377Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0377)[0]
    const v = r8d0377Of(key)!
    v.text = '污染'
    expect(r8d0377Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0377Of(bad)).toBeNull()
      expect(r8d0377Line(bad)).toBe('')
      expect(r8d0377Level(bad)).toBe(0)
      expect(isR8D0377(bad)).toBe(false)
    }
  })

  it('r8d0377Ids 与表键一致', () => {
    expect(r8d0377Ids()).toEqual(Object.keys(R8D0377))
  })

  it('r8d0377Level / isR8D0377 一致', () => {
    for (const key of Object.keys(R8D0377)) expect(r8d0377Level(key)).toBe(r8d0377Of(key)!.level)
    const hit = Object.keys(R8D0377).find((k) => r8d0377Level(k) >= 2)!
    expect(isR8D0377(hit)).toBe(true)
    expect(isR8D0377('nope')).toBe(false)
  })

  it('r8d0377Line 含文字', () => {
    const key = Object.keys(R8D0377)[0]
    expect(r8d0377Line(key)).toContain(r8d0377Of(key)!.text)
  })
})
