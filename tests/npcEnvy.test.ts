import { describe, it, expect } from 'vitest'
import { ENVIES, envyOf, envyLine, envyLevel, isEnvious, envyIds } from '../shared/social/npcEnvy'

describe('NPC 羡慕', () => {
  it('每人都有羡慕记录', () => {
    for (const key of Object.keys(ENVIES)) {
      const v = envyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('envyOf 返回副本，未知给 null', () => {
    const key = Object.keys(ENVIES)[0]
    const v = envyOf(key)!
    v.text = '污染'
    expect(envyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(envyOf(bad)).toBeNull()
      expect(envyLine(bad)).toBe('')
      expect(envyLevel(bad)).toBe(0)
      expect(isEnvious(bad)).toBe(false)
    }
  })

  it('envyIds 与表键一致', () => {
    expect(envyIds()).toEqual(Object.keys(ENVIES))
  })

  it('envyLevel / isEnvious 一致', () => {
    for (const key of Object.keys(ENVIES)) expect(envyLevel(key)).toBe(envyOf(key)!.level)
    const hit = Object.keys(ENVIES).find((k) => envyLevel(k) >= 7)!
    expect(isEnvious(hit)).toBe(true)
    expect(isEnvious('nope')).toBe(false)
  })

  it('envyLine 含文字', () => {
    const key = Object.keys(ENVIES)[0]
    expect(envyLine(key)).toContain(envyOf(key)!.text)
  })
})
