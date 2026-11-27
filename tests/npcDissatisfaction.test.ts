import { describe, it, expect } from 'vitest'
import { DISSATISFACTIONS, dissatisfactionOf, dissatisfactionLine, dissatisfactionLevel, isDissatisfied, dissatisfactionIds } from '../shared/social/npcDissatisfaction'

describe('NPC 不满', () => {
  it('每人都有不满记录', () => {
    for (const key of Object.keys(DISSATISFACTIONS)) {
      const v = dissatisfactionOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('dissatisfactionOf 返回副本，未知给 null', () => {
    const key = Object.keys(DISSATISFACTIONS)[0]
    const v = dissatisfactionOf(key)!
    v.text = '污染'
    expect(dissatisfactionOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dissatisfactionOf(bad)).toBeNull()
      expect(dissatisfactionLine(bad)).toBe('')
      expect(dissatisfactionLevel(bad)).toBe(0)
      expect(isDissatisfied(bad)).toBe(false)
    }
  })

  it('dissatisfactionIds 与表键一致', () => {
    expect(dissatisfactionIds()).toEqual(Object.keys(DISSATISFACTIONS))
  })

  it('dissatisfactionLevel / isDissatisfied 一致', () => {
    for (const key of Object.keys(DISSATISFACTIONS)) expect(dissatisfactionLevel(key)).toBe(dissatisfactionOf(key)!.level)
    const hit = Object.keys(DISSATISFACTIONS).find((k) => dissatisfactionLevel(k) >= 6)!
    expect(isDissatisfied(hit)).toBe(true)
    expect(isDissatisfied('nope')).toBe(false)
  })

  it('dissatisfactionLine 含文字', () => {
    const key = Object.keys(DISSATISFACTIONS)[0]
    expect(dissatisfactionLine(key)).toContain(dissatisfactionOf(key)!.text)
  })
})
