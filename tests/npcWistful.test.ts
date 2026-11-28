import { describe, it, expect } from 'vitest'
import { WISTFULS, wistfulOf, wistfulLine, wistfulLevel, isWistful, wistfulIds } from '../shared/social/npcWistful'

describe('NPC 怅惘', () => {
  it('每人都有怅惘记录', () => {
    for (const key of Object.keys(WISTFULS)) {
      const v = wistfulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('wistfulOf 返回副本，未知给 null', () => {
    const key = Object.keys(WISTFULS)[0]
    const v = wistfulOf(key)!
    v.text = '污染'
    expect(wistfulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(wistfulOf(bad)).toBeNull()
      expect(wistfulLine(bad)).toBe('')
      expect(wistfulLevel(bad)).toBe(0)
      expect(isWistful(bad)).toBe(false)
    }
  })

  it('wistfulIds 与表键一致', () => {
    expect(wistfulIds()).toEqual(Object.keys(WISTFULS))
  })

  it('wistfulLevel / isWistful 一致', () => {
    for (const key of Object.keys(WISTFULS)) expect(wistfulLevel(key)).toBe(wistfulOf(key)!.level)
    const hit = Object.keys(WISTFULS).find((k) => wistfulLevel(k) >= 7)!
    expect(isWistful(hit)).toBe(true)
    expect(isWistful('nope')).toBe(false)
  })

  it('wistfulLine 含文字', () => {
    const key = Object.keys(WISTFULS)[0]
    expect(wistfulLine(key)).toContain(wistfulOf(key)!.text)
  })
})
