import { describe, it, expect } from 'vitest'
import { CASUALS, casualOf, casualLine, casualLevel, isCasual, casualIds } from '../shared/social/npcCasual'

describe('NPC 随意', () => {
  it('每人都有随意记录', () => {
    for (const key of Object.keys(CASUALS)) {
      const v = casualOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('casualOf 返回副本，未知给 null', () => {
    const key = Object.keys(CASUALS)[0]
    const v = casualOf(key)!
    v.text = '污染'
    expect(casualOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(casualOf(bad)).toBeNull()
      expect(casualLine(bad)).toBe('')
      expect(casualLevel(bad)).toBe(0)
      expect(isCasual(bad)).toBe(false)
    }
  })

  it('casualIds 与表键一致', () => {
    expect(casualIds()).toEqual(Object.keys(CASUALS))
  })

  it('casualLevel / isCasual 一致', () => {
    for (const key of Object.keys(CASUALS)) expect(casualLevel(key)).toBe(casualOf(key)!.level)
    const hit = Object.keys(CASUALS).find((k) => casualLevel(k) >= 7)!
    expect(isCasual(hit)).toBe(true)
    expect(isCasual('nope')).toBe(false)
  })

  it('casualLine 含文字', () => {
    const key = Object.keys(CASUALS)[0]
    expect(casualLine(key)).toContain(casualOf(key)!.text)
  })
})
