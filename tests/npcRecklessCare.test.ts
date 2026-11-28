import { describe, it, expect } from 'vitest'
import { RECKLESSCARES, recklessCareOf, recklessCareLine, recklessCareLevel, isRecklessCare, recklessCareIds } from '../shared/social/npcRecklessCare'

describe('NPC 莽撞', () => {
  it('每人都有莽撞记录', () => {
    for (const key of Object.keys(RECKLESSCARES)) {
      const v = recklessCareOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('recklessCareOf 返回副本，未知给 null', () => {
    const key = Object.keys(RECKLESSCARES)[0]
    const v = recklessCareOf(key)!
    v.text = '污染'
    expect(recklessCareOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(recklessCareOf(bad)).toBeNull()
      expect(recklessCareLine(bad)).toBe('')
      expect(recklessCareLevel(bad)).toBe(0)
      expect(isRecklessCare(bad)).toBe(false)
    }
  })

  it('recklessCareIds 与表键一致', () => {
    expect(recklessCareIds()).toEqual(Object.keys(RECKLESSCARES))
  })

  it('recklessCareLevel / isRecklessCare 一致', () => {
    for (const key of Object.keys(RECKLESSCARES)) expect(recklessCareLevel(key)).toBe(recklessCareOf(key)!.level)
    const hit = Object.keys(RECKLESSCARES).find((k) => recklessCareLevel(k) >= 7)!
    expect(isRecklessCare(hit)).toBe(true)
    expect(isRecklessCare('nope')).toBe(false)
  })

  it('recklessCareLine 含文字', () => {
    const key = Object.keys(RECKLESSCARES)[0]
    expect(recklessCareLine(key)).toContain(recklessCareOf(key)!.text)
  })
})
