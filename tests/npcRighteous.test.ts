import { describe, it, expect } from 'vitest'
import { RIGHTEOUSES, righteousOf, righteousLine, righteousLevel, isRighteous, righteousIds } from '../shared/social/npcRighteous'

describe('NPC 正直', () => {
  it('每人都有正直记录', () => {
    for (const key of Object.keys(RIGHTEOUSES)) {
      const v = righteousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('righteousOf 返回副本，未知给 null', () => {
    const key = Object.keys(RIGHTEOUSES)[0]
    const v = righteousOf(key)!
    v.text = '污染'
    expect(righteousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(righteousOf(bad)).toBeNull()
      expect(righteousLine(bad)).toBe('')
      expect(righteousLevel(bad)).toBe(0)
      expect(isRighteous(bad)).toBe(false)
    }
  })

  it('righteousIds 与表键一致', () => {
    expect(righteousIds()).toEqual(Object.keys(RIGHTEOUSES))
  })

  it('righteousLevel / isRighteous 一致', () => {
    for (const key of Object.keys(RIGHTEOUSES)) expect(righteousLevel(key)).toBe(righteousOf(key)!.level)
    const hit = Object.keys(RIGHTEOUSES).find((k) => righteousLevel(k) >= 7)!
    expect(isRighteous(hit)).toBe(true)
    expect(isRighteous('nope')).toBe(false)
  })

  it('righteousLine 含文字', () => {
    const key = Object.keys(RIGHTEOUSES)[0]
    expect(righteousLine(key)).toContain(righteousOf(key)!.text)
  })
})
