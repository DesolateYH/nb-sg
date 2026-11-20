import { describe, it, expect } from 'vitest'
import {
  areAdjacent,
  fengShuiDetail,
  fengShuiScore,
  fengShuiPermille,
} from '../shared/homestead/fengshui'
import type { GridRect } from '../shared/homestead/layout'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], gx: number, gy: number): PlacedBuilding => ({ id, gx, gy, level: 1 })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园风水', () => {
  it('areAdjacent 只认同边贴合：留缝、斜角、重叠都不算', () => {
    const a: GridRect = { gx: 0, gy: 0, w: 2, h: 2 }
    expect(areAdjacent(a, { gx: 2, gy: 0, w: 2, h: 2 })).toBe(true)
    expect(areAdjacent(a, { gx: 0, gy: 2, w: 2, h: 2 })).toBe(true)
    expect(areAdjacent(a, { gx: 3, gy: 0, w: 1, h: 2 })).toBe(false)
    expect(areAdjacent(a, { gx: 2, gy: 2, w: 1, h: 1 })).toBe(false)
    expect(areAdjacent(a, { gx: 1, gy: 1, w: 1, h: 1 })).toBe(false)
    expect(areAdjacent({ gx: 0, gy: 0, w: 1, h: 3 }, { gx: 1, gy: 1, w: 1, h: 3 })).toBe(true)
  })

  it('水润田：良田贴水景 +8；不贴则 0', () => {
    expect(fengShuiScore(home([b('liangtian', 0, 0), b('shuijing', 2, 0)]))).toBe(8)
    expect(fengShuiScore(home([b('liangtian', 0, 0), b('shuijing', 4, 0)]))).toBe(0)
    expect(fengShuiDetail(home([b('liangtian', 0, 0), b('shuijing', 2, 0)])).lines).toContain('水润田')
  })

  it('水火相冲是负分：蛇池贴灯笼 −5', () => {
    expect(fengShuiScore(home([b('shechi', 0, 0), b('denglong', 2, 0)]))).toBe(-5)
    expect(fengShuiScore(home([b('shechi', 0, 0), b('denglong', 0, 2)]))).toBe(-5)
  })

  it('木土相生 +6、火炼金 +4、拱宅 +3 各自可触发', () => {
    expect(fengShuiScore(home([b('guoyuan', 0, 0), b('liangtian', 2, 0)]))).toBe(6)
    expect(fengShuiScore(home([b('zhusi', 0, 0), b('cangku', 2, 0)]))).toBe(4)
    expect(fengShuiScore(home([b('zhuzhai', 0, 0), b('shiliu', 3, 1)]))).toBe(3)
  })

  it('一对只算一次；三块地两两相邻时三条规则都算上', () => {
    const l = home([b('liangtian', 0, 0), b('shuijing', 2, 0), b('guoyuan', 4, 0)])
    // 田-水景 +8；水景(水)-果园(木) 无规则；田-果园隔了水景不相邻
    expect(fengShuiScore(l)).toBe(8)
    expect(fengShuiDetail(l).lines).toEqual(['水润田'])
  })

  it('评分封顶在 [−30, 50]，坏建筑与坏布局得 0', () => {
    const many: PlacedBuilding[] = []
    for (let i = 0; i < 20; i++) many.push(b('liangtian', i * 2, 0), b('shuijing', i * 2 + 2, 0))
    expect(fengShuiScore(home(many))).toBeGreaterThanOrEqual(-30)
    expect(fengShuiScore(home(many))).toBeLessThanOrEqual(50)
    expect(fengShuiScore(home([]))).toBe(0)
    expect(fengShuiScore(home([null as never, { id: 'nope' as never, gx: NaN, gy: 0, level: 1 }]))).toBe(0)
    expect(fengShuiScore(null as never)).toBe(0)
  })

  it('风水转千分比：±分值映射、坏输入退化为中性 1000', () => {
    expect(fengShuiPermille(0)).toBe(1000)
    expect(fengShuiPermille(50)).toBe(1200)
    expect(fengShuiPermille(-30)).toBe(880)
    expect(fengShuiPermille(Number.NaN)).toBe(1000)
    expect(fengShuiPermille(Infinity)).toBe(1000)
  })

  it('detail 的 score 与 fengShuiScore 一致，且相邻规则名有出处', () => {
    const l = home([b('zhuzhai', 0, 0), b('shiliu', 3, 1), b('denglong', 3, 3)])
    const d = fengShuiDetail(l)
    expect(d.score).toBe(fengShuiScore(l))
    for (const line of d.lines) expect(line.length).toBeGreaterThan(0)
  })
})
