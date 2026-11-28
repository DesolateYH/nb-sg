import { describe, it, expect } from 'vitest'
import { IDLES, idleOf, idleLine, idleLevel, isIdle, idleIds } from '../shared/social/npcIdle'

describe('NPC 懒怠', () => {
  it('每人都有懒怠记录', () => {
    for (const key of Object.keys(IDLES)) {
      const v = idleOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('idleOf 返回副本，未知给 null', () => {
    const key = Object.keys(IDLES)[0]
    const v = idleOf(key)!
    v.text = '污染'
    expect(idleOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(idleOf(bad)).toBeNull()
      expect(idleLine(bad)).toBe('')
      expect(idleLevel(bad)).toBe(0)
      expect(isIdle(bad)).toBe(false)
    }
  })

  it('idleIds 与表键一致', () => {
    expect(idleIds()).toEqual(Object.keys(IDLES))
  })

  it('idleLevel / isIdle 一致', () => {
    for (const key of Object.keys(IDLES)) expect(idleLevel(key)).toBe(idleOf(key)!.level)
    const hit = Object.keys(IDLES).find((k) => idleLevel(k) >= 6)!
    expect(isIdle(hit)).toBe(true)
    expect(isIdle('nope')).toBe(false)
  })

  it('idleLine 含文字', () => {
    const key = Object.keys(IDLES)[0]
    expect(idleLine(key)).toContain(idleOf(key)!.text)
  })
})
