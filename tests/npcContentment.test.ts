import { describe, it, expect } from 'vitest'
import { CONTENTMENTS, contentmentOf, contentmentLine, contentmentLevel, isContent, contentmentIds } from '../shared/social/npcContentment'

describe('NPC 知足', () => {
  it('每人都有知足记录', () => {
    for (const key of Object.keys(CONTENTMENTS)) {
      const v = contentmentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('contentmentOf 返回副本，未知给 null', () => {
    const key = Object.keys(CONTENTMENTS)[0]
    const v = contentmentOf(key)!
    v.text = '污染'
    expect(contentmentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(contentmentOf(bad)).toBeNull()
      expect(contentmentLine(bad)).toBe('')
      expect(contentmentLevel(bad)).toBe(0)
      expect(isContent(bad)).toBe(false)
    }
  })

  it('contentmentIds 与表键一致', () => {
    expect(contentmentIds()).toEqual(Object.keys(CONTENTMENTS))
  })

  it('contentmentLevel / isContent 一致', () => {
    for (const key of Object.keys(CONTENTMENTS)) expect(contentmentLevel(key)).toBe(contentmentOf(key)!.level)
    const hit = Object.keys(CONTENTMENTS).find((k) => contentmentLevel(k) >= 6)!
    expect(isContent(hit)).toBe(true)
    expect(isContent('nope')).toBe(false)
  })

  it('contentmentLine 含文字', () => {
    const key = Object.keys(CONTENTMENTS)[0]
    expect(contentmentLine(key)).toContain(contentmentOf(key)!.text)
  })
})
