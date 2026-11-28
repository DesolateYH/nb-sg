import { describe, it, expect } from 'vitest'
import { RESERVEDS, reservedOf, reservedLine, reservedLevel, isReservedType, reservedIds } from '../shared/social/npcReserved'

describe('NPC 内敛', () => {
  it('每人都有内敛记录', () => {
    for (const key of Object.keys(RESERVEDS)) {
      const v = reservedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('reservedOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESERVEDS)[0]
    const v = reservedOf(key)!
    v.text = '污染'
    expect(reservedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reservedOf(bad)).toBeNull()
      expect(reservedLine(bad)).toBe('')
      expect(reservedLevel(bad)).toBe(0)
      expect(isReservedType(bad)).toBe(false)
    }
  })

  it('reservedIds 与表键一致', () => {
    expect(reservedIds()).toEqual(Object.keys(RESERVEDS))
  })

  it('reservedLevel / isReservedType 一致', () => {
    for (const key of Object.keys(RESERVEDS)) expect(reservedLevel(key)).toBe(reservedOf(key)!.level)
    const hit = Object.keys(RESERVEDS).find((k) => reservedLevel(k) >= 6)!
    expect(isReservedType(hit)).toBe(true)
    expect(isReservedType('nope')).toBe(false)
  })

  it('reservedLine 含文字', () => {
    const key = Object.keys(RESERVEDS)[0]
    expect(reservedLine(key)).toContain(reservedOf(key)!.text)
  })
})
