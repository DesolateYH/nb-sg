import { describe, it, expect } from 'vitest'
import { DETACHMENTS, detachmentOf, detachmentLine, detachmentLevel, isDetached, detachmentIds } from '../shared/social/npcDetachment'

describe('NPC 淡漠', () => {
  it('每人都有淡漠记录', () => {
    for (const key of Object.keys(DETACHMENTS)) {
      const v = detachmentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('detachmentOf 返回副本，未知给 null', () => {
    const key = Object.keys(DETACHMENTS)[0]
    const v = detachmentOf(key)!
    v.text = '污染'
    expect(detachmentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(detachmentOf(bad)).toBeNull()
      expect(detachmentLine(bad)).toBe('')
      expect(detachmentLevel(bad)).toBe(0)
      expect(isDetached(bad)).toBe(false)
    }
  })

  it('detachmentIds 与表键一致', () => {
    expect(detachmentIds()).toEqual(Object.keys(DETACHMENTS))
  })

  it('detachmentLevel / isDetached 一致', () => {
    for (const key of Object.keys(DETACHMENTS)) expect(detachmentLevel(key)).toBe(detachmentOf(key)!.level)
    const hit = Object.keys(DETACHMENTS).find((k) => detachmentLevel(k) >= 6)!
    expect(isDetached(hit)).toBe(true)
    expect(isDetached('nope')).toBe(false)
  })

  it('detachmentLine 含文字', () => {
    const key = Object.keys(DETACHMENTS)[0]
    expect(detachmentLine(key)).toContain(detachmentOf(key)!.text)
  })
})
