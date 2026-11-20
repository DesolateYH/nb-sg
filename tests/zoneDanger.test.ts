import { describe, it, expect } from 'vitest'
import { recommendedLevel } from '../shared/zoneEcology'
import { zoneDangerStars, zoneDangerText } from '../shared/zoneDanger'

const ORDER = ['bamboo', 'creek', 'ruins', 'scree'] as const

describe('四带危险评级', () => {
  it('从内到外 1~4 星，随推荐等级单调递增', () => {
    const stars = ORDER.map(zoneDangerStars)
    expect(stars).toEqual([1, 2, 3, 4])
    for (let i = 1; i < ORDER.length; i++) {
      expect(recommendedLevel(ORDER[i])).toBeGreaterThan(recommendedLevel(ORDER[i - 1]))
      expect(stars[i]).toBeGreaterThan(stars[i - 1])
    }
  })

  it('星级是一句能画出来的实心/空心串', () => {
    expect(zoneDangerText('bamboo')).toBe('★☆☆☆')
    expect(zoneDangerText('scree')).toBe('★★★★')
    for (const t of ORDER) {
      expect(zoneDangerText(t)).toHaveLength(4)
    }
  })

  it('未知地带与非字符串输入退化成 0 星与空串', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(zoneDangerStars(bad)).toBe(0)
      expect(zoneDangerText(bad)).toBe('')
    }
  })
})
