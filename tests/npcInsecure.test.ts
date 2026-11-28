import { describe, it, expect } from 'vitest'
import { INSECURES, insecureOf, insecureLine, insecureLevel, isInsecure, insecureIds } from '../shared/social/npcInsecure'

describe('NPC 自卑', () => {
  it('每人都有自卑记录', () => {
    for (const key of Object.keys(INSECURES)) {
      const v = insecureOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('insecureOf 返回副本，未知给 null', () => {
    const key = Object.keys(INSECURES)[0]
    const v = insecureOf(key)!
    v.text = '污染'
    expect(insecureOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(insecureOf(bad)).toBeNull()
      expect(insecureLine(bad)).toBe('')
      expect(insecureLevel(bad)).toBe(0)
      expect(isInsecure(bad)).toBe(false)
    }
  })

  it('insecureIds 与表键一致', () => {
    expect(insecureIds()).toEqual(Object.keys(INSECURES))
  })

  it('insecureLevel / isInsecure 一致', () => {
    for (const key of Object.keys(INSECURES)) expect(insecureLevel(key)).toBe(insecureOf(key)!.level)
    const hit = Object.keys(INSECURES).find((k) => insecureLevel(k) >= 6)!
    expect(isInsecure(hit)).toBe(true)
    expect(isInsecure('nope')).toBe(false)
  })

  it('insecureLine 含文字', () => {
    const key = Object.keys(INSECURES)[0]
    expect(insecureLine(key)).toContain(insecureOf(key)!.text)
  })
})
