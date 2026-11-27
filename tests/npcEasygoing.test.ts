import { describe, it, expect } from 'vitest'
import { EASYGOINGS, easygoingOf, easygoingLine, easygoingLevel, isEasygoing, easygoingIds } from '../shared/social/npcEasygoing'

describe('NPC 随和', () => {
  it('每人都有随和记录', () => {
    for (const key of Object.keys(EASYGOINGS)) {
      const v = easygoingOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('easygoingOf 返回副本，未知给 null', () => {
    const key = Object.keys(EASYGOINGS)[0]
    const v = easygoingOf(key)!
    v.text = '污染'
    expect(easygoingOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(easygoingOf(bad)).toBeNull()
      expect(easygoingLine(bad)).toBe('')
      expect(easygoingLevel(bad)).toBe(0)
      expect(isEasygoing(bad)).toBe(false)
    }
  })

  it('easygoingIds 与表键一致', () => {
    expect(easygoingIds()).toEqual(Object.keys(EASYGOINGS))
  })

  it('easygoingLevel / isEasygoing 一致', () => {
    for (const key of Object.keys(EASYGOINGS)) expect(easygoingLevel(key)).toBe(easygoingOf(key)!.level)
    const hit = Object.keys(EASYGOINGS).find((k) => easygoingLevel(k) >= 6)!
    expect(isEasygoing(hit)).toBe(true)
    expect(isEasygoing('nope')).toBe(false)
  })

  it('easygoingLine 含文字', () => {
    const key = Object.keys(EASYGOINGS)[0]
    expect(easygoingLine(key)).toContain(easygoingOf(key)!.text)
  })
})
