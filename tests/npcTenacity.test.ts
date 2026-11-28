import { describe, it, expect } from 'vitest'
import { TENACITIES, tenacityOf, tenacityLine, tenacityLevel, isTenacious, tenacityIds } from '../shared/social/npcTenacity'

describe('NPC 韧性', () => {
  it('每人都有韧性记录', () => {
    for (const key of Object.keys(TENACITIES)) {
      const v = tenacityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('tenacityOf 返回副本，未知给 null', () => {
    const key = Object.keys(TENACITIES)[0]
    const v = tenacityOf(key)!
    v.text = '污染'
    expect(tenacityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tenacityOf(bad)).toBeNull()
      expect(tenacityLine(bad)).toBe('')
      expect(tenacityLevel(bad)).toBe(0)
      expect(isTenacious(bad)).toBe(false)
    }
  })

  it('tenacityIds 与表键一致', () => {
    expect(tenacityIds()).toEqual(Object.keys(TENACITIES))
  })

  it('tenacityLevel / isTenacious 一致', () => {
    for (const key of Object.keys(TENACITIES)) expect(tenacityLevel(key)).toBe(tenacityOf(key)!.level)
    const hit = Object.keys(TENACITIES).find((k) => tenacityLevel(k) >= 7)!
    expect(isTenacious(hit)).toBe(true)
    expect(isTenacious('nope')).toBe(false)
  })

  it('tenacityLine 含文字', () => {
    const key = Object.keys(TENACITIES)[0]
    expect(tenacityLine(key)).toContain(tenacityOf(key)!.text)
  })
})
