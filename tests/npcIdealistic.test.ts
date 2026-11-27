import { describe, it, expect } from 'vitest'
import { IDEALISTICS, idealisticOf, idealisticLine, idealisticLevel, isIdealistic, idealisticIds } from '../shared/social/npcIdealistic'

describe('NPC 理想主义', () => {
  it('每人都有理想主义记录', () => {
    for (const key of Object.keys(IDEALISTICS)) {
      const v = idealisticOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('idealisticOf 返回副本，未知给 null', () => {
    const key = Object.keys(IDEALISTICS)[0]
    const v = idealisticOf(key)!
    v.text = '污染'
    expect(idealisticOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(idealisticOf(bad)).toBeNull()
      expect(idealisticLine(bad)).toBe('')
      expect(idealisticLevel(bad)).toBe(0)
      expect(isIdealistic(bad)).toBe(false)
    }
  })

  it('idealisticIds 与表键一致', () => {
    expect(idealisticIds()).toEqual(Object.keys(IDEALISTICS))
  })

  it('idealisticLevel / isIdealistic 一致', () => {
    for (const key of Object.keys(IDEALISTICS)) expect(idealisticLevel(key)).toBe(idealisticOf(key)!.level)
    const hit = Object.keys(IDEALISTICS).find((k) => idealisticLevel(k) >= 6)!
    expect(isIdealistic(hit)).toBe(true)
    expect(isIdealistic('nope')).toBe(false)
  })

  it('idealisticLine 含文字', () => {
    const key = Object.keys(IDEALISTICS)[0]
    expect(idealisticLine(key)).toContain(idealisticOf(key)!.text)
  })
})
