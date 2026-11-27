import { describe, it, expect } from 'vitest'
import { PRIDEHURTS, prideHurtOf, prideHurtLine, prideHurtLevel, isProudHurt, prideHurtIds } from '../shared/social/npcPrideHurt'

describe('NPC 自尊心', () => {
  it('每人都有自尊心记录', () => {
    for (const key of Object.keys(PRIDEHURTS)) {
      const v = prideHurtOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('prideHurtOf 返回副本，未知给 null', () => {
    const key = Object.keys(PRIDEHURTS)[0]
    const v = prideHurtOf(key)!
    v.text = '污染'
    expect(prideHurtOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(prideHurtOf(bad)).toBeNull()
      expect(prideHurtLine(bad)).toBe('')
      expect(prideHurtLevel(bad)).toBe(0)
      expect(isProudHurt(bad)).toBe(false)
    }
  })

  it('prideHurtIds 与表键一致', () => {
    expect(prideHurtIds()).toEqual(Object.keys(PRIDEHURTS))
  })

  it('prideHurtLevel / isProudHurt 一致', () => {
    for (const key of Object.keys(PRIDEHURTS)) expect(prideHurtLevel(key)).toBe(prideHurtOf(key)!.level)
    const hit = Object.keys(PRIDEHURTS).find((k) => prideHurtLevel(k) >= 7)!
    expect(isProudHurt(hit)).toBe(true)
    expect(isProudHurt('nope')).toBe(false)
  })

  it('prideHurtLine 含文字', () => {
    const key = Object.keys(PRIDEHURTS)[0]
    expect(prideHurtLine(key)).toContain(prideHurtOf(key)!.text)
  })
})
