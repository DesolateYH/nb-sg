import { describe, it, expect } from 'vitest'
import { CONTEMPTS, contemptOf, contemptLine, contemptLevel, isContemptuous, contemptIds } from '../shared/social/npcContempt'

describe('NPC 轻蔑', () => {
  it('每人都有轻蔑记录', () => {
    for (const key of Object.keys(CONTEMPTS)) {
      const v = contemptOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('contemptOf 返回副本，未知给 null', () => {
    const key = Object.keys(CONTEMPTS)[0]
    const v = contemptOf(key)!
    v.text = '污染'
    expect(contemptOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(contemptOf(bad)).toBeNull()
      expect(contemptLine(bad)).toBe('')
      expect(contemptLevel(bad)).toBe(0)
      expect(isContemptuous(bad)).toBe(false)
    }
  })

  it('contemptIds 与表键一致', () => {
    expect(contemptIds()).toEqual(Object.keys(CONTEMPTS))
  })

  it('contemptLevel / isContemptuous 一致', () => {
    for (const key of Object.keys(CONTEMPTS)) expect(contemptLevel(key)).toBe(contemptOf(key)!.level)
    const hit = Object.keys(CONTEMPTS).find((k) => contemptLevel(k) >= 6)!
    expect(isContemptuous(hit)).toBe(true)
    expect(isContemptuous('nope')).toBe(false)
  })

  it('contemptLine 含文字', () => {
    const key = Object.keys(CONTEMPTS)[0]
    expect(contemptLine(key)).toContain(contemptOf(key)!.text)
  })
})
