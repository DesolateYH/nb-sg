import { describe, it, expect } from 'vitest'
import { UNSCRUPULOUSSES, unscrupulousOf, unscrupulousLine, unscrupulousLevel, isUnscrupulous, unscrupulousIds } from '../shared/social/npcUnscrupulous'

describe('NPC 没良心', () => {
  it('每人都有没良心记录', () => {
    for (const key of Object.keys(UNSCRUPULOUSSES)) {
      const v = unscrupulousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('unscrupulousOf 返回副本，未知给 null', () => {
    const key = Object.keys(UNSCRUPULOUSSES)[0]
    const v = unscrupulousOf(key)!
    v.text = '污染'
    expect(unscrupulousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(unscrupulousOf(bad)).toBeNull()
      expect(unscrupulousLine(bad)).toBe('')
      expect(unscrupulousLevel(bad)).toBe(0)
      expect(isUnscrupulous(bad)).toBe(false)
    }
  })

  it('unscrupulousIds 与表键一致', () => {
    expect(unscrupulousIds()).toEqual(Object.keys(UNSCRUPULOUSSES))
  })

  it('unscrupulousLevel / isUnscrupulous 一致', () => {
    for (const key of Object.keys(UNSCRUPULOUSSES)) expect(unscrupulousLevel(key)).toBe(unscrupulousOf(key)!.level)
    const hit = Object.keys(UNSCRUPULOUSSES).find((k) => unscrupulousLevel(k) >= 6)!
    expect(isUnscrupulous(hit)).toBe(true)
    expect(isUnscrupulous('nope')).toBe(false)
  })

  it('unscrupulousLine 含文字', () => {
    const key = Object.keys(UNSCRUPULOUSSES)[0]
    expect(unscrupulousLine(key)).toContain(unscrupulousOf(key)!.text)
  })
})
