import { describe, expect, it } from 'vitest'
import { MOBS } from '../shared/mobs'
import type { Terrain } from '../shared/map'
import { ZONE_LEVEL_SPAN, recommendedLevel, zoneLevelBand } from '../shared/zoneEcology'

describe('地带生态变异硬化（zoneEcology）', () => {
  it('四带的推荐等级分别取自各带常驻怪：竹林-竹叶青、溪谷-小迷猴、古迹-红雕、乱石岗-小红蛛', () => {
    expect(recommendedLevel('bamboo')).toBe(MOBS.zhuyeqing.level)
    expect(recommendedLevel('creek')).toBe(MOBS.xiaomihou.level)
    expect(recommendedLevel('ruins')).toBe(MOBS.hongdiao.level)
    expect(recommendedLevel('scree')).toBe(MOBS.xiaohongzhu.level)
  })

  it('等级带跨度钉在 4，下界为推荐等级', () => {
    expect(ZONE_LEVEL_SPAN).toBe(4)
    const b = zoneLevelBand('creek')
    expect(b.min).toBe(MOBS.xiaomihou.level)
    expect(b.max).toBe(MOBS.xiaomihou.level + 4)
  })

  it('未知地带的等级带为 {0,0}，而不是带着跨度的 {0,4}', () => {
    expect(zoneLevelBand('nope' as Terrain)).toEqual({ min: 0, max: 0 })
  })

  it('原型链键与非字符串不是地带：推荐等级为 0，不因取到函数而抛错', () => {
    for (const bad of ['toString', 'constructor', '__proto__', 42, null] as unknown as Terrain[]) {
      expect(recommendedLevel(bad), String(bad)).toBe(0)
    }
  })
})
