import { describe, it, expect } from 'vitest'
import { CUNNINGS, cunningOf, cunningLine, cunningLevel, isCunning, cunningIds } from '../shared/social/npcCunning'

describe('NPC 狡黠', () => {
  it('每人都有狡黠记录', () => {
    for (const key of Object.keys(CUNNINGS)) {
      const v = cunningOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cunningOf 返回副本，未知给 null', () => {
    const key = Object.keys(CUNNINGS)[0]
    const v = cunningOf(key)!
    v.text = '污染'
    expect(cunningOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cunningOf(bad)).toBeNull()
      expect(cunningLine(bad)).toBe('')
      expect(cunningLevel(bad)).toBe(0)
      expect(isCunning(bad)).toBe(false)
    }
  })

  it('cunningIds 与表键一致', () => {
    expect(cunningIds()).toEqual(Object.keys(CUNNINGS))
  })

  it('cunningLevel / isCunning 一致', () => {
    for (const key of Object.keys(CUNNINGS)) expect(cunningLevel(key)).toBe(cunningOf(key)!.level)
    const hit = Object.keys(CUNNINGS).find((k) => cunningLevel(k) >= 7)!
    expect(isCunning(hit)).toBe(true)
    expect(isCunning('nope')).toBe(false)
  })

  it('cunningLine 含文字', () => {
    const key = Object.keys(CUNNINGS)[0]
    expect(cunningLine(key)).toContain(cunningOf(key)!.text)
  })
})
