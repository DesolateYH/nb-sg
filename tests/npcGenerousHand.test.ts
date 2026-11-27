import { describe, it, expect } from 'vitest'
import { GENEROUSHANDS, generousHandOf, generousHandLine, generousHandLevel, isGenerousHand, generousHandIds } from '../shared/social/npcGenerousHand'

describe('NPC 慷慨', () => {
  it('每人都有慷慨记录', () => {
    for (const key of Object.keys(GENEROUSHANDS)) {
      const v = generousHandOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('generousHandOf 返回副本，未知给 null', () => {
    const key = Object.keys(GENEROUSHANDS)[0]
    const v = generousHandOf(key)!
    v.text = '污染'
    expect(generousHandOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(generousHandOf(bad)).toBeNull()
      expect(generousHandLine(bad)).toBe('')
      expect(generousHandLevel(bad)).toBe(0)
      expect(isGenerousHand(bad)).toBe(false)
    }
  })

  it('generousHandIds 与表键一致', () => {
    expect(generousHandIds()).toEqual(Object.keys(GENEROUSHANDS))
  })

  it('generousHandLevel / isGenerousHand 一致', () => {
    for (const key of Object.keys(GENEROUSHANDS)) expect(generousHandLevel(key)).toBe(generousHandOf(key)!.level)
    const hit = Object.keys(GENEROUSHANDS).find((k) => generousHandLevel(k) >= 7)!
    expect(isGenerousHand(hit)).toBe(true)
    expect(isGenerousHand('nope')).toBe(false)
  })

  it('generousHandLine 含文字', () => {
    const key = Object.keys(GENEROUSHANDS)[0]
    expect(generousHandLine(key)).toContain(generousHandOf(key)!.text)
  })
})
