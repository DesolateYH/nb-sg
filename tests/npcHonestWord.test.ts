import { describe, it, expect } from 'vitest'
import { HONESTWORDS, honestWordOf, honestWordLine, honestWordLevel, isHonestWord, honestWordIds } from '../shared/social/npcHonestWord'

describe('NPC 实话', () => {
  it('每人都有实话记录', () => {
    for (const key of Object.keys(HONESTWORDS)) {
      const v = honestWordOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('honestWordOf 返回副本，未知给 null', () => {
    const key = Object.keys(HONESTWORDS)[0]
    const v = honestWordOf(key)!
    v.text = '污染'
    expect(honestWordOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(honestWordOf(bad)).toBeNull()
      expect(honestWordLine(bad)).toBe('')
      expect(honestWordLevel(bad)).toBe(0)
      expect(isHonestWord(bad)).toBe(false)
    }
  })

  it('honestWordIds 与表键一致', () => {
    expect(honestWordIds()).toEqual(Object.keys(HONESTWORDS))
  })

  it('honestWordLevel / isHonestWord 一致', () => {
    for (const key of Object.keys(HONESTWORDS)) expect(honestWordLevel(key)).toBe(honestWordOf(key)!.level)
    const hit = Object.keys(HONESTWORDS).find((k) => honestWordLevel(k) >= 7)!
    expect(isHonestWord(hit)).toBe(true)
    expect(isHonestWord('nope')).toBe(false)
  })

  it('honestWordLine 含文字', () => {
    const key = Object.keys(HONESTWORDS)[0]
    expect(honestWordLine(key)).toContain(honestWordOf(key)!.text)
  })
})
