import { describe, it, expect } from 'vitest'
import { HUMBLEHEARTS, humbleHeartOf, humbleHeartLine, humbleHeartLevel, isHumbleHeart, humbleHeartIds } from '../shared/social/npcHumbleHeart'

describe('NPC 虚心', () => {
  it('每人都有虚心记录', () => {
    for (const key of Object.keys(HUMBLEHEARTS)) {
      const v = humbleHeartOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('humbleHeartOf 返回副本，未知给 null', () => {
    const key = Object.keys(HUMBLEHEARTS)[0]
    const v = humbleHeartOf(key)!
    v.text = '污染'
    expect(humbleHeartOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(humbleHeartOf(bad)).toBeNull()
      expect(humbleHeartLine(bad)).toBe('')
      expect(humbleHeartLevel(bad)).toBe(0)
      expect(isHumbleHeart(bad)).toBe(false)
    }
  })

  it('humbleHeartIds 与表键一致', () => {
    expect(humbleHeartIds()).toEqual(Object.keys(HUMBLEHEARTS))
  })

  it('humbleHeartLevel / isHumbleHeart 一致', () => {
    for (const key of Object.keys(HUMBLEHEARTS)) expect(humbleHeartLevel(key)).toBe(humbleHeartOf(key)!.level)
    const hit = Object.keys(HUMBLEHEARTS).find((k) => humbleHeartLevel(k) >= 7)!
    expect(isHumbleHeart(hit)).toBe(true)
    expect(isHumbleHeart('nope')).toBe(false)
  })

  it('humbleHeartLine 含文字', () => {
    const key = Object.keys(HUMBLEHEARTS)[0]
    expect(humbleHeartLine(key)).toContain(humbleHeartOf(key)!.text)
  })
})
