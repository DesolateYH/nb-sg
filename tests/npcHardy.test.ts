import { describe, it, expect } from 'vitest'
import { HARDYS, hardyOf, hardyLine, hardyLevel, isHardy, hardyIds } from '../shared/social/npcHardy'

describe('NPC 吃苦耐劳', () => {
  it('每人都有吃苦耐劳记录', () => {
    for (const key of Object.keys(HARDYS)) {
      const v = hardyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('hardyOf 返回副本，未知给 null', () => {
    const key = Object.keys(HARDYS)[0]
    const v = hardyOf(key)!
    v.text = '污染'
    expect(hardyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hardyOf(bad)).toBeNull()
      expect(hardyLine(bad)).toBe('')
      expect(hardyLevel(bad)).toBe(0)
      expect(isHardy(bad)).toBe(false)
    }
  })

  it('hardyIds 与表键一致', () => {
    expect(hardyIds()).toEqual(Object.keys(HARDYS))
  })

  it('hardyLevel / isHardy 一致', () => {
    for (const key of Object.keys(HARDYS)) expect(hardyLevel(key)).toBe(hardyOf(key)!.level)
    const hit = Object.keys(HARDYS).find((k) => hardyLevel(k) >= 7)!
    expect(isHardy(hit)).toBe(true)
    expect(isHardy('nope')).toBe(false)
  })

  it('hardyLine 含文字', () => {
    const key = Object.keys(HARDYS)[0]
    expect(hardyLine(key)).toContain(hardyOf(key)!.text)
  })
})
