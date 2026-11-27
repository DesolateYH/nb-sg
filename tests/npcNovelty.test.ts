import { describe, it, expect } from 'vitest'
import { NOVELTIES, noveltyOf, noveltyLine, noveltyLevel, isNoveltySeeking, noveltyIds } from '../shared/social/npcNovelty'

describe('NPC 喜新', () => {
  it('每人都有喜新记录', () => {
    for (const key of Object.keys(NOVELTIES)) {
      const v = noveltyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('noveltyOf 返回副本，未知给 null', () => {
    const key = Object.keys(NOVELTIES)[0]
    const v = noveltyOf(key)!
    v.text = '污染'
    expect(noveltyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(noveltyOf(bad)).toBeNull()
      expect(noveltyLine(bad)).toBe('')
      expect(noveltyLevel(bad)).toBe(0)
      expect(isNoveltySeeking(bad)).toBe(false)
    }
  })

  it('noveltyIds 与表键一致', () => {
    expect(noveltyIds()).toEqual(Object.keys(NOVELTIES))
  })

  it('noveltyLevel / isNoveltySeeking 一致', () => {
    for (const key of Object.keys(NOVELTIES)) expect(noveltyLevel(key)).toBe(noveltyOf(key)!.level)
    const hit = Object.keys(NOVELTIES).find((k) => noveltyLevel(k) >= 6)!
    expect(isNoveltySeeking(hit)).toBe(true)
    expect(isNoveltySeeking('nope')).toBe(false)
  })

  it('noveltyLine 含文字', () => {
    const key = Object.keys(NOVELTIES)[0]
    expect(noveltyLine(key)).toContain(noveltyOf(key)!.text)
  })
})
