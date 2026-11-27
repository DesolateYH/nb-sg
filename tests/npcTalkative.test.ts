import { describe, it, expect } from 'vitest'
import { TALKATIVES, talkativeOf, talkativeLine, talkativeLevel, isTalkative, talkativeIds } from '../shared/social/npcTalkative'

describe('NPC 话多', () => {
  it('每人都有话多记录', () => {
    for (const key of Object.keys(TALKATIVES)) {
      const v = talkativeOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('talkativeOf 返回副本，未知给 null', () => {
    const key = Object.keys(TALKATIVES)[0]
    const v = talkativeOf(key)!
    v.text = '污染'
    expect(talkativeOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(talkativeOf(bad)).toBeNull()
      expect(talkativeLine(bad)).toBe('')
      expect(talkativeLevel(bad)).toBe(0)
      expect(isTalkative(bad)).toBe(false)
    }
  })

  it('talkativeIds 与表键一致', () => {
    expect(talkativeIds()).toEqual(Object.keys(TALKATIVES))
  })

  it('talkativeLevel / isTalkative 一致', () => {
    for (const key of Object.keys(TALKATIVES)) expect(talkativeLevel(key)).toBe(talkativeOf(key)!.level)
    const hit = Object.keys(TALKATIVES).find((k) => talkativeLevel(k) >= 7)!
    expect(isTalkative(hit)).toBe(true)
    expect(isTalkative('nope')).toBe(false)
  })

  it('talkativeLine 含文字', () => {
    const key = Object.keys(TALKATIVES)[0]
    expect(talkativeLine(key)).toContain(talkativeOf(key)!.text)
  })
})
