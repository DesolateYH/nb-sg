import { describe, it, expect } from 'vitest'
import { TALKS, talkOf, talkLine, talkLevel, isTalk, talkIds } from '../shared/social/npcTalk'

describe('NPC 空谈', () => {
  it('每人都有空谈记录', () => {
    for (const key of Object.keys(TALKS)) {
      const v = talkOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('talkOf 返回副本，未知给 null', () => {
    const key = Object.keys(TALKS)[0]
    const v = talkOf(key)!
    v.text = '污染'
    expect(talkOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(talkOf(bad)).toBeNull()
      expect(talkLine(bad)).toBe('')
      expect(talkLevel(bad)).toBe(0)
      expect(isTalk(bad)).toBe(false)
    }
  })

  it('talkIds 与表键一致', () => {
    expect(talkIds()).toEqual(Object.keys(TALKS))
  })

  it('talkLevel / isTalk 一致', () => {
    for (const key of Object.keys(TALKS)) expect(talkLevel(key)).toBe(talkOf(key)!.level)
    const hit = Object.keys(TALKS).find((k) => talkLevel(k) >= 6)!
    expect(isTalk(hit)).toBe(true)
    expect(isTalk('nope')).toBe(false)
  })

  it('talkLine 含文字', () => {
    const key = Object.keys(TALKS)[0]
    expect(talkLine(key)).toContain(talkOf(key)!.text)
  })
})
