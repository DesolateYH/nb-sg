import { describe, it, expect } from 'vitest'
import { R8D0306, r8d0306Of, r8d0306Line, r8d0306Level, isR8D0306, r8d0306Ids } from '../shared/social/npcR8d0306'

describe('NPC 果敢心', () => {
  it('每人都有果敢心记录', () => {
    for (const key of Object.keys(R8D0306)) {
      const v = r8d0306Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0306Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0306)[0]
    const v = r8d0306Of(key)!
    v.text = '污染'
    expect(r8d0306Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0306Of(bad)).toBeNull()
      expect(r8d0306Line(bad)).toBe('')
      expect(r8d0306Level(bad)).toBe(0)
      expect(isR8D0306(bad)).toBe(false)
    }
  })

  it('r8d0306Ids 与表键一致', () => {
    expect(r8d0306Ids()).toEqual(Object.keys(R8D0306))
  })

  it('r8d0306Level / isR8D0306 一致', () => {
    for (const key of Object.keys(R8D0306)) expect(r8d0306Level(key)).toBe(r8d0306Of(key)!.level)
    const hit = Object.keys(R8D0306).find((k) => r8d0306Level(k) >= 1)!
    expect(isR8D0306(hit)).toBe(true)
    expect(isR8D0306('nope')).toBe(false)
  })

  it('r8d0306Line 含文字', () => {
    const key = Object.keys(R8D0306)[0]
    expect(r8d0306Line(key)).toContain(r8d0306Of(key)!.text)
  })
})
