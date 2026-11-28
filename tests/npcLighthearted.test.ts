import { describe, it, expect } from 'vitest'
import { LIGHTHEARTEDS, lightheartedOf, lightheartedLine, lightheartedLevel, isLighthearted, lightheartedIds } from '../shared/social/npcLighthearted'

describe('NPC 轻松', () => {
  it('每人都有轻松记录', () => {
    for (const key of Object.keys(LIGHTHEARTEDS)) {
      const v = lightheartedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('lightheartedOf 返回副本，未知给 null', () => {
    const key = Object.keys(LIGHTHEARTEDS)[0]
    const v = lightheartedOf(key)!
    v.text = '污染'
    expect(lightheartedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(lightheartedOf(bad)).toBeNull()
      expect(lightheartedLine(bad)).toBe('')
      expect(lightheartedLevel(bad)).toBe(0)
      expect(isLighthearted(bad)).toBe(false)
    }
  })

  it('lightheartedIds 与表键一致', () => {
    expect(lightheartedIds()).toEqual(Object.keys(LIGHTHEARTEDS))
  })

  it('lightheartedLevel / isLighthearted 一致', () => {
    for (const key of Object.keys(LIGHTHEARTEDS)) expect(lightheartedLevel(key)).toBe(lightheartedOf(key)!.level)
    const hit = Object.keys(LIGHTHEARTEDS).find((k) => lightheartedLevel(k) >= 7)!
    expect(isLighthearted(hit)).toBe(true)
    expect(isLighthearted('nope')).toBe(false)
  })

  it('lightheartedLine 含文字', () => {
    const key = Object.keys(LIGHTHEARTEDS)[0]
    expect(lightheartedLine(key)).toContain(lightheartedOf(key)!.text)
  })
})
