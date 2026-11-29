import { describe, it, expect } from 'vitest'
import { R8D0846, r8d0846Of, r8d0846Line, r8d0846Level, isR8D0846, r8d0846Ids } from '../shared/social/npcR8d0846'

describe('NPC 机警胆', () => {
  it('每人都有机警胆记录', () => {
    for (const key of Object.keys(R8D0846)) {
      const v = r8d0846Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0846Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0846)[0]
    const v = r8d0846Of(key)!
    v.text = '污染'
    expect(r8d0846Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0846Of(bad)).toBeNull()
      expect(r8d0846Line(bad)).toBe('')
      expect(r8d0846Level(bad)).toBe(0)
      expect(isR8D0846(bad)).toBe(false)
    }
  })

  it('r8d0846Ids 与表键一致', () => {
    expect(r8d0846Ids()).toEqual(Object.keys(R8D0846))
  })

  it('r8d0846Level / isR8D0846 一致', () => {
    for (const key of Object.keys(R8D0846)) expect(r8d0846Level(key)).toBe(r8d0846Of(key)!.level)
    const hit = Object.keys(R8D0846).find((k) => r8d0846Level(k) >= 1)!
    expect(isR8D0846(hit)).toBe(true)
    expect(isR8D0846('nope')).toBe(false)
  })

  it('r8d0846Line 含文字', () => {
    const key = Object.keys(R8D0846)[0]
    expect(r8d0846Line(key)).toContain(r8d0846Of(key)!.text)
  })
})
