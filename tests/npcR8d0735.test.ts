import { describe, it, expect } from 'vitest'
import { R8D0735, r8d0735Of, r8d0735Line, r8d0735Level, isR8D0735, r8d0735Ids } from '../shared/social/npcR8d0735'

describe('NPC 豁达骨', () => {
  it('每人都有豁达骨记录', () => {
    for (const key of Object.keys(R8D0735)) {
      const v = r8d0735Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0735Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0735)[0]
    const v = r8d0735Of(key)!
    v.text = '污染'
    expect(r8d0735Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0735Of(bad)).toBeNull()
      expect(r8d0735Line(bad)).toBe('')
      expect(r8d0735Level(bad)).toBe(0)
      expect(isR8D0735(bad)).toBe(false)
    }
  })

  it('r8d0735Ids 与表键一致', () => {
    expect(r8d0735Ids()).toEqual(Object.keys(R8D0735))
  })

  it('r8d0735Level / isR8D0735 一致', () => {
    for (const key of Object.keys(R8D0735)) expect(r8d0735Level(key)).toBe(r8d0735Of(key)!.level)
    const hit = Object.keys(R8D0735).find((k) => r8d0735Level(k) >= 5)!
    expect(isR8D0735(hit)).toBe(true)
    expect(isR8D0735('nope')).toBe(false)
  })

  it('r8d0735Line 含文字', () => {
    const key = Object.keys(R8D0735)[0]
    expect(r8d0735Line(key)).toContain(r8d0735Of(key)!.text)
  })
})
