import { describe, it, expect } from 'vitest'
import { ZENS, zenOf, zenLine, zenLevel, isZen, zenIds } from '../shared/social/npcZen'

describe('NPC 淡然', () => {
  it('每人都有淡然记录', () => {
    for (const key of Object.keys(ZENS)) {
      const v = zenOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('zenOf 返回副本，未知给 null', () => {
    const key = Object.keys(ZENS)[0]
    const v = zenOf(key)!
    v.text = '污染'
    expect(zenOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(zenOf(bad)).toBeNull()
      expect(zenLine(bad)).toBe('')
      expect(zenLevel(bad)).toBe(0)
      expect(isZen(bad)).toBe(false)
    }
  })

  it('zenIds 与表键一致', () => {
    expect(zenIds()).toEqual(Object.keys(ZENS))
  })

  it('zenLevel / isZen 一致', () => {
    for (const key of Object.keys(ZENS)) expect(zenLevel(key)).toBe(zenOf(key)!.level)
    const hit = Object.keys(ZENS).find((k) => zenLevel(k) >= 7)!
    expect(isZen(hit)).toBe(true)
    expect(isZen('nope')).toBe(false)
  })

  it('zenLine 含文字', () => {
    const key = Object.keys(ZENS)[0]
    expect(zenLine(key)).toContain(zenOf(key)!.text)
  })
})
