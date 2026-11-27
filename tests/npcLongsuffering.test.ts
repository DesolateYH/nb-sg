import { describe, it, expect } from 'vitest'
import { LONGSUFFERINGS, longsufferingOf, longsufferingLine, longsufferingLevel, isLongsuffering, longsufferingIds } from '../shared/social/npcLongsuffering'

describe('NPC 耐心忍受', () => {
  it('每人都有耐心忍受记录', () => {
    for (const key of Object.keys(LONGSUFFERINGS)) {
      const v = longsufferingOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('longsufferingOf 返回副本，未知给 null', () => {
    const key = Object.keys(LONGSUFFERINGS)[0]
    const v = longsufferingOf(key)!
    v.text = '污染'
    expect(longsufferingOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(longsufferingOf(bad)).toBeNull()
      expect(longsufferingLine(bad)).toBe('')
      expect(longsufferingLevel(bad)).toBe(0)
      expect(isLongsuffering(bad)).toBe(false)
    }
  })

  it('longsufferingIds 与表键一致', () => {
    expect(longsufferingIds()).toEqual(Object.keys(LONGSUFFERINGS))
  })

  it('longsufferingLevel / isLongsuffering 一致', () => {
    for (const key of Object.keys(LONGSUFFERINGS)) expect(longsufferingLevel(key)).toBe(longsufferingOf(key)!.level)
    const hit = Object.keys(LONGSUFFERINGS).find((k) => longsufferingLevel(k) >= 7)!
    expect(isLongsuffering(hit)).toBe(true)
    expect(isLongsuffering('nope')).toBe(false)
  })

  it('longsufferingLine 含文字', () => {
    const key = Object.keys(LONGSUFFERINGS)[0]
    expect(longsufferingLine(key)).toContain(longsufferingOf(key)!.text)
  })
})
