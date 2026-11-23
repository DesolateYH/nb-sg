import { describe, it, expect } from 'vitest'
import { MOBS } from '../shared/mobs'
import {
  ZONE_LEVEL_SPAN, recommendedLevel, zoneLevelBand,
} from '../shared/zoneEcology'

describe('四带推荐等级', () => {
  it('每带的推荐等级就是那一带常驻怪的等级 —— 推荐打什么就写什么', () => {
    expect(recommendedLevel('bamboo')).toBe(MOBS.zhuyeqing.level)
    expect(recommendedLevel('creek')).toBe(MOBS.xiaomihou.level)
    expect(recommendedLevel('ruins')).toBe(MOBS.hongdiao.level)
    expect(recommendedLevel('scree')).toBe(MOBS.xiaohongzhu.level)
  })

  it('从内到外推荐等级递增 —— 分带的意义就是越往外越强', () => {
    const order = ['bamboo', 'creek', 'ruins', 'scree'] as const
    for (let i = 1; i < order.length; i++) {
      expect(recommendedLevel(order[i])).toBeGreaterThan(recommendedLevel(order[i - 1]))
    }
  })

  it('等级带从推荐等级起、跨 demo 自创的跨度', () => {
    expect(zoneLevelBand('bamboo')).toEqual({
      min: MOBS.zhuyeqing.level,
      max: MOBS.zhuyeqing.level + ZONE_LEVEL_SPAN,
    })
    expect(zoneLevelBand('scree')).toEqual({
      min: MOBS.xiaohongzhu.level,
      max: MOBS.xiaohongzhu.level + ZONE_LEVEL_SPAN,
    })
  })

  it('每带等级带的下界就是推荐等级', () => {
    for (const t of ['bamboo', 'creek', 'ruins', 'scree'] as const) {
      expect(zoneLevelBand(t).min).toBe(recommendedLevel(t))
    }
  })

  it('未知地带与非字符串输入退化成 0 带，不抛错也不产 NaN', () => {
    for (const bad of ['nope', '', 'toString', '__proto__', 42, null, undefined] as any[]) {
      expect(recommendedLevel(bad)).toBe(0)
      expect(zoneLevelBand(bad)).toEqual({ min: 0, max: 0 })
    }
  })
})
