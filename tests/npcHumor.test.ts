import { describe, it, expect } from 'vitest'
import { HUMORS, humorOf, humorLine, humorLevel, isHumorous, humorIds } from '../shared/social/npcHumor'

describe('NPC 幽默', () => {
  it('每人都有幽默记录', () => {
    for (const key of Object.keys(HUMORS)) {
      const v = humorOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('humorOf 返回副本，未知给 null', () => {
    const key = Object.keys(HUMORS)[0]
    const v = humorOf(key)!
    v.text = '污染'
    expect(humorOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(humorOf(bad)).toBeNull()
      expect(humorLine(bad)).toBe('')
      expect(humorLevel(bad)).toBe(0)
      expect(isHumorous(bad)).toBe(false)
    }
  })

  it('humorIds 与表键一致', () => {
    expect(humorIds()).toEqual(Object.keys(HUMORS))
  })

  it('humorLevel / isHumorous 一致', () => {
    for (const key of Object.keys(HUMORS)) expect(humorLevel(key)).toBe(humorOf(key)!.level)
    const hit = Object.keys(HUMORS).find((k) => humorLevel(k) >= 6)!
    expect(isHumorous(hit)).toBe(true)
    expect(isHumorous('nope')).toBe(false)
  })

  it('humorLine 含文字', () => {
    const key = Object.keys(HUMORS)[0]
    expect(humorLine(key)).toContain(humorOf(key)!.text)
  })
})
