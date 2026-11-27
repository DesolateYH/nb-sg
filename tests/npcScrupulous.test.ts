import { describe, it, expect } from 'vitest'
import { SCRUPULOUSSES, scrupulousOf, scrupulousLine, scrupulousLevel, isScrupulous, scrupulousIds } from '../shared/social/npcScrupulous'

describe('NPC 较真', () => {
  it('每人都有较真记录', () => {
    for (const key of Object.keys(SCRUPULOUSSES)) {
      const v = scrupulousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('scrupulousOf 返回副本，未知给 null', () => {
    const key = Object.keys(SCRUPULOUSSES)[0]
    const v = scrupulousOf(key)!
    v.text = '污染'
    expect(scrupulousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(scrupulousOf(bad)).toBeNull()
      expect(scrupulousLine(bad)).toBe('')
      expect(scrupulousLevel(bad)).toBe(0)
      expect(isScrupulous(bad)).toBe(false)
    }
  })

  it('scrupulousIds 与表键一致', () => {
    expect(scrupulousIds()).toEqual(Object.keys(SCRUPULOUSSES))
  })

  it('scrupulousLevel / isScrupulous 一致', () => {
    for (const key of Object.keys(SCRUPULOUSSES)) expect(scrupulousLevel(key)).toBe(scrupulousOf(key)!.level)
    const hit = Object.keys(SCRUPULOUSSES).find((k) => scrupulousLevel(k) >= 7)!
    expect(isScrupulous(hit)).toBe(true)
    expect(isScrupulous('nope')).toBe(false)
  })

  it('scrupulousLine 含文字', () => {
    const key = Object.keys(SCRUPULOUSSES)[0]
    expect(scrupulousLine(key)).toContain(scrupulousOf(key)!.text)
  })
})
