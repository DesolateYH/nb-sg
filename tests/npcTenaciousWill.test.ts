import { describe, it, expect } from 'vitest'
import { TENACIOUSWILLS, tenaciousWillOf, tenaciousWillLine, tenaciousWillLevel, isTenaciousWill, tenaciousWillIds } from '../shared/social/npcTenaciousWill'

describe('NPC 不屈', () => {
  it('每人都有不屈记录', () => {
    for (const key of Object.keys(TENACIOUSWILLS)) {
      const v = tenaciousWillOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('tenaciousWillOf 返回副本，未知给 null', () => {
    const key = Object.keys(TENACIOUSWILLS)[0]
    const v = tenaciousWillOf(key)!
    v.text = '污染'
    expect(tenaciousWillOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tenaciousWillOf(bad)).toBeNull()
      expect(tenaciousWillLine(bad)).toBe('')
      expect(tenaciousWillLevel(bad)).toBe(0)
      expect(isTenaciousWill(bad)).toBe(false)
    }
  })

  it('tenaciousWillIds 与表键一致', () => {
    expect(tenaciousWillIds()).toEqual(Object.keys(TENACIOUSWILLS))
  })

  it('tenaciousWillLevel / isTenaciousWill 一致', () => {
    for (const key of Object.keys(TENACIOUSWILLS)) expect(tenaciousWillLevel(key)).toBe(tenaciousWillOf(key)!.level)
    const hit = Object.keys(TENACIOUSWILLS).find((k) => tenaciousWillLevel(k) >= 7)!
    expect(isTenaciousWill(hit)).toBe(true)
    expect(isTenaciousWill('nope')).toBe(false)
  })

  it('tenaciousWillLine 含文字', () => {
    const key = Object.keys(TENACIOUSWILLS)[0]
    expect(tenaciousWillLine(key)).toContain(tenaciousWillOf(key)!.text)
  })
})
