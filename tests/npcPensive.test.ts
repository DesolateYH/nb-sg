import { describe, it, expect } from 'vitest'
import { PENSIVES, pensiveOf, pensiveLine, pensiveLevel, isPensive, pensiveIds } from '../shared/social/npcPensive'

describe('NPC 沉思', () => {
  it('每人都有沉思记录', () => {
    for (const key of Object.keys(PENSIVES)) {
      const v = pensiveOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('pensiveOf 返回副本，未知给 null', () => {
    const key = Object.keys(PENSIVES)[0]
    const v = pensiveOf(key)!
    v.text = '污染'
    expect(pensiveOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pensiveOf(bad)).toBeNull()
      expect(pensiveLine(bad)).toBe('')
      expect(pensiveLevel(bad)).toBe(0)
      expect(isPensive(bad)).toBe(false)
    }
  })

  it('pensiveIds 与表键一致', () => {
    expect(pensiveIds()).toEqual(Object.keys(PENSIVES))
  })

  it('pensiveLevel / isPensive 一致', () => {
    for (const key of Object.keys(PENSIVES)) expect(pensiveLevel(key)).toBe(pensiveOf(key)!.level)
    const hit = Object.keys(PENSIVES).find((k) => pensiveLevel(k) >= 7)!
    expect(isPensive(hit)).toBe(true)
    expect(isPensive('nope')).toBe(false)
  })

  it('pensiveLine 含文字', () => {
    const key = Object.keys(PENSIVES)[0]
    expect(pensiveLine(key)).toContain(pensiveOf(key)!.text)
  })
})
