import { describe, it, expect } from 'vitest'
import { PLAYFULNESSES, playfulnessOf, playfulnessLine, playfulnessLevel, isPlayful, playfulnessIds } from '../shared/social/npcPlayfulness'

describe('NPC 顽皮', () => {
  it('每人都有顽皮记录', () => {
    for (const key of Object.keys(PLAYFULNESSES)) {
      const v = playfulnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('playfulnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(PLAYFULNESSES)[0]
    const v = playfulnessOf(key)!
    v.text = '污染'
    expect(playfulnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(playfulnessOf(bad)).toBeNull()
      expect(playfulnessLine(bad)).toBe('')
      expect(playfulnessLevel(bad)).toBe(0)
      expect(isPlayful(bad)).toBe(false)
    }
  })

  it('playfulnessIds 与表键一致', () => {
    expect(playfulnessIds()).toEqual(Object.keys(PLAYFULNESSES))
  })

  it('playfulnessLevel / isPlayful 一致', () => {
    for (const key of Object.keys(PLAYFULNESSES)) expect(playfulnessLevel(key)).toBe(playfulnessOf(key)!.level)
    const hit = Object.keys(PLAYFULNESSES).find((k) => playfulnessLevel(k) >= 6)!
    expect(isPlayful(hit)).toBe(true)
    expect(isPlayful('nope')).toBe(false)
  })

  it('playfulnessLine 含文字', () => {
    const key = Object.keys(PLAYFULNESSES)[0]
    expect(playfulnessLine(key)).toContain(playfulnessOf(key)!.text)
  })
})
