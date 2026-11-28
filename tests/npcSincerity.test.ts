import { describe, it, expect } from 'vitest'
import { SINCERITIES, sincerityOf, sincerityLine, sincerityLevel, isSincere, sincerityIds } from '../shared/social/npcSincerity'

describe('NPC 真诚', () => {
  it('每人都有真诚记录', () => {
    for (const key of Object.keys(SINCERITIES)) {
      const v = sincerityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sincerityOf 返回副本，未知给 null', () => {
    const key = Object.keys(SINCERITIES)[0]
    const v = sincerityOf(key)!
    v.text = '污染'
    expect(sincerityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sincerityOf(bad)).toBeNull()
      expect(sincerityLine(bad)).toBe('')
      expect(sincerityLevel(bad)).toBe(0)
      expect(isSincere(bad)).toBe(false)
    }
  })

  it('sincerityIds 与表键一致', () => {
    expect(sincerityIds()).toEqual(Object.keys(SINCERITIES))
  })

  it('sincerityLevel / isSincere 一致', () => {
    for (const key of Object.keys(SINCERITIES)) expect(sincerityLevel(key)).toBe(sincerityOf(key)!.level)
    const hit = Object.keys(SINCERITIES).find((k) => sincerityLevel(k) >= 7)!
    expect(isSincere(hit)).toBe(true)
    expect(isSincere('nope')).toBe(false)
  })

  it('sincerityLine 含文字', () => {
    const key = Object.keys(SINCERITIES)[0]
    expect(sincerityLine(key)).toContain(sincerityOf(key)!.text)
  })
})
