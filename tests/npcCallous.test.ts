import { describe, it, expect } from 'vitest'
import { CALLOUSES, callousOf, callousLine, callousLevel, isCallous, callousIds } from '../shared/social/npcCallous'

describe('NPC 冷硬', () => {
  it('每人都有冷硬记录', () => {
    for (const key of Object.keys(CALLOUSES)) {
      const v = callousOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('callousOf 返回副本，未知给 null', () => {
    const key = Object.keys(CALLOUSES)[0]
    const v = callousOf(key)!
    v.text = '污染'
    expect(callousOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(callousOf(bad)).toBeNull()
      expect(callousLine(bad)).toBe('')
      expect(callousLevel(bad)).toBe(0)
      expect(isCallous(bad)).toBe(false)
    }
  })

  it('callousIds 与表键一致', () => {
    expect(callousIds()).toEqual(Object.keys(CALLOUSES))
  })

  it('callousLevel / isCallous 一致', () => {
    for (const key of Object.keys(CALLOUSES)) expect(callousLevel(key)).toBe(callousOf(key)!.level)
    const hit = Object.keys(CALLOUSES).find((k) => callousLevel(k) >= 7)!
    expect(isCallous(hit)).toBe(true)
    expect(isCallous('nope')).toBe(false)
  })

  it('callousLine 含文字', () => {
    const key = Object.keys(CALLOUSES)[0]
    expect(callousLine(key)).toContain(callousOf(key)!.text)
  })
})
