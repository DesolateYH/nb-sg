import { describe, it, expect } from 'vitest'
import { TACITURNS, taciturnOf, taciturnLine, taciturnLevel, isTaciturn, taciturnIds } from '../shared/social/npcTaciturn'

describe('NPC 寡言', () => {
  it('每人都有寡言记录', () => {
    for (const key of Object.keys(TACITURNS)) {
      const v = taciturnOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('taciturnOf 返回副本，未知给 null', () => {
    const key = Object.keys(TACITURNS)[0]
    const v = taciturnOf(key)!
    v.text = '污染'
    expect(taciturnOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(taciturnOf(bad)).toBeNull()
      expect(taciturnLine(bad)).toBe('')
      expect(taciturnLevel(bad)).toBe(0)
      expect(isTaciturn(bad)).toBe(false)
    }
  })

  it('taciturnIds 与表键一致', () => {
    expect(taciturnIds()).toEqual(Object.keys(TACITURNS))
  })

  it('taciturnLevel / isTaciturn 一致', () => {
    for (const key of Object.keys(TACITURNS)) expect(taciturnLevel(key)).toBe(taciturnOf(key)!.level)
    const hit = Object.keys(TACITURNS).find((k) => taciturnLevel(k) >= 6)!
    expect(isTaciturn(hit)).toBe(true)
    expect(isTaciturn('nope')).toBe(false)
  })

  it('taciturnLine 含文字', () => {
    const key = Object.keys(TACITURNS)[0]
    expect(taciturnLine(key)).toContain(taciturnOf(key)!.text)
  })
})
