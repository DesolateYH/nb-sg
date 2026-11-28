import { describe, it, expect } from 'vitest'
import { SKEPTICALS, skepticalOf, skepticalLine, skepticalLevel, isSkeptical, skepticalIds } from '../shared/social/npcSkeptical'

describe('NPC 多疑', () => {
  it('每人都有多疑记录', () => {
    for (const key of Object.keys(SKEPTICALS)) {
      const v = skepticalOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('skepticalOf 返回副本，未知给 null', () => {
    const key = Object.keys(SKEPTICALS)[0]
    const v = skepticalOf(key)!
    v.text = '污染'
    expect(skepticalOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(skepticalOf(bad)).toBeNull()
      expect(skepticalLine(bad)).toBe('')
      expect(skepticalLevel(bad)).toBe(0)
      expect(isSkeptical(bad)).toBe(false)
    }
  })

  it('skepticalIds 与表键一致', () => {
    expect(skepticalIds()).toEqual(Object.keys(SKEPTICALS))
  })

  it('skepticalLevel / isSkeptical 一致', () => {
    for (const key of Object.keys(SKEPTICALS)) expect(skepticalLevel(key)).toBe(skepticalOf(key)!.level)
    const hit = Object.keys(SKEPTICALS).find((k) => skepticalLevel(k) >= 7)!
    expect(isSkeptical(hit)).toBe(true)
    expect(isSkeptical('nope')).toBe(false)
  })

  it('skepticalLine 含文字', () => {
    const key = Object.keys(SKEPTICALS)[0]
    expect(skepticalLine(key)).toContain(skepticalOf(key)!.text)
  })
})
