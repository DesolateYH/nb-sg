import { describe, it, expect } from 'vitest'
import { VENGEANCES, vengeanceOf, vengeanceLine, vengeanceLevel, isVengeful, vengeanceIds } from '../shared/social/npcVengeance'

describe('NPC 复仇心', () => {
  it('每人都有复仇心记录', () => {
    for (const key of Object.keys(VENGEANCES)) {
      const v = vengeanceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('vengeanceOf 返回副本，未知给 null', () => {
    const key = Object.keys(VENGEANCES)[0]
    const v = vengeanceOf(key)!
    v.text = '污染'
    expect(vengeanceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vengeanceOf(bad)).toBeNull()
      expect(vengeanceLine(bad)).toBe('')
      expect(vengeanceLevel(bad)).toBe(0)
      expect(isVengeful(bad)).toBe(false)
    }
  })

  it('vengeanceIds 与表键一致', () => {
    expect(vengeanceIds()).toEqual(Object.keys(VENGEANCES))
  })

  it('vengeanceLevel / isVengeful 一致', () => {
    for (const key of Object.keys(VENGEANCES)) expect(vengeanceLevel(key)).toBe(vengeanceOf(key)!.level)
    const hit = Object.keys(VENGEANCES).find((k) => vengeanceLevel(k) >= 7)!
    expect(isVengeful(hit)).toBe(true)
    expect(isVengeful('nope')).toBe(false)
  })

  it('vengeanceLine 含文字', () => {
    const key = Object.keys(VENGEANCES)[0]
    expect(vengeanceLine(key)).toContain(vengeanceOf(key)!.text)
  })
})
