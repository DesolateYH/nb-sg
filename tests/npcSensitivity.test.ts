import { describe, it, expect } from 'vitest'
import { SENSITIVITIES, sensitivityOf, sensitivityLine, sensitivityLevel, isSensitive, sensitivityIds } from '../shared/social/npcSensitivity'

describe('NPC 敏感', () => {
  it('每人都有敏感记录', () => {
    for (const key of Object.keys(SENSITIVITIES)) {
      const v = sensitivityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sensitivityOf 返回副本，未知给 null', () => {
    const key = Object.keys(SENSITIVITIES)[0]
    const v = sensitivityOf(key)!
    v.text = '污染'
    expect(sensitivityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sensitivityOf(bad)).toBeNull()
      expect(sensitivityLine(bad)).toBe('')
      expect(sensitivityLevel(bad)).toBe(0)
      expect(isSensitive(bad)).toBe(false)
    }
  })

  it('sensitivityIds 与表键一致', () => {
    expect(sensitivityIds()).toEqual(Object.keys(SENSITIVITIES))
  })

  it('sensitivityLevel / isSensitive 一致', () => {
    for (const key of Object.keys(SENSITIVITIES)) expect(sensitivityLevel(key)).toBe(sensitivityOf(key)!.level)
    const hit = Object.keys(SENSITIVITIES).find((k) => sensitivityLevel(k) >= 7)!
    expect(isSensitive(hit)).toBe(true)
    expect(isSensitive('nope')).toBe(false)
  })

  it('sensitivityLine 含文字', () => {
    const key = Object.keys(SENSITIVITIES)[0]
    expect(sensitivityLine(key)).toContain(sensitivityOf(key)!.text)
  })
})
