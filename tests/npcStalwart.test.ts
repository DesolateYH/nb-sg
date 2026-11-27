import { describe, it, expect } from 'vitest'
import { STALWARTS, stalwartOf, stalwartLine, stalwartLevel, isStalwart, stalwartIds } from '../shared/social/npcStalwart'

describe('NPC 坚毅', () => {
  it('每人都有坚毅记录', () => {
    for (const key of Object.keys(STALWARTS)) {
      const v = stalwartOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('stalwartOf 返回副本，未知给 null', () => {
    const key = Object.keys(STALWARTS)[0]
    const v = stalwartOf(key)!
    v.text = '污染'
    expect(stalwartOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(stalwartOf(bad)).toBeNull()
      expect(stalwartLine(bad)).toBe('')
      expect(stalwartLevel(bad)).toBe(0)
      expect(isStalwart(bad)).toBe(false)
    }
  })

  it('stalwartIds 与表键一致', () => {
    expect(stalwartIds()).toEqual(Object.keys(STALWARTS))
  })

  it('stalwartLevel / isStalwart 一致', () => {
    for (const key of Object.keys(STALWARTS)) expect(stalwartLevel(key)).toBe(stalwartOf(key)!.level)
    const hit = Object.keys(STALWARTS).find((k) => stalwartLevel(k) >= 7)!
    expect(isStalwart(hit)).toBe(true)
    expect(isStalwart('nope')).toBe(false)
  })

  it('stalwartLine 含文字', () => {
    const key = Object.keys(STALWARTS)[0]
    expect(stalwartLine(key)).toContain(stalwartOf(key)!.text)
  })
})
