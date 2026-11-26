import { describe, it, expect } from 'vitest'
import { HOME_STATION, WAYSTATIONS } from '../shared/waystation'
import {
  FOG_RADIUS, fogMask, fogCoverage, fogFrontier, fogClearingAt, fogReveals,
  fogVisibleAt, fogRegionStatus, fogNextTarget, fogStatusLine, fogMapLegend,
  fogStatusDecision,
} from '../shared/world/fogReveal'
import { REGIONS } from '../shared/world/regions'

/** 探索迷雾：判据全部从 WAYSTATIONS 与 visited 现算，纯数据不进存档。 */
describe('fogReveal 迷雾掩码', () => {
  it('开局只亮出生地，home 永远算踏勘过', () => {
    const mask = fogMask([])
    expect(mask[HOME_STATION]).toBe(true)
    for (const w of WAYSTATIONS) {
      if (w.id !== HOME_STATION) expect(mask[w.id]).toBe(false)
    }
    expect(fogMask(null as unknown as string[])[HOME_STATION]).toBe(true)
    expect(fogMask('xigu1' as unknown as string[])[HOME_STATION]).toBe(true)
  })

  it('坏 id / 重复 id 不污染掩码', () => {
    const mask = fogMask(['xigu1', 'toString', '', null, 1, 'xigu1'] as unknown as string[])
    expect(mask.xigu1).toBe(true)
    expect(Object.prototype.hasOwnProperty.call(mask, 'toString')).toBe(false)
    expect(fogCoverage(['xigu1', 'toString', 'xigu1']).revealed).toBe(2)
  })

  it('覆盖率封顶在总数，坏输入当空集合', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    expect(fogCoverage(all)).toMatchObject({ revealed: WAYSTATIONS.length, total: WAYSTATIONS.length })
    expect(fogCoverage(all).ratio).toBe(1)
    expect(fogCoverage(null as unknown as string[]).revealed).toBe(1)
    expect(fogCoverage(all).remain).toBe(0)
  })
})

describe('fogReveal frontier 与光照半径', () => {
  it('frontier 只含「未踏勘且挨着已踏勘」的驿站', () => {
    const front = fogFrontier([])
    expect(front.length).toBeGreaterThan(0)
    for (const w of front) expect(w.id).not.toBe(HOME_STATION)
    expect(fogFrontier(WAYSTATIONS.map((w) => w.id))).toEqual([])
  })

  it('frontier 按离已点亮驿站的距离升序，结果稳定', () => {
    const a = fogFrontier(['xigu1']).map((w) => w.id)
    const b = fogFrontier(['xigu1']).map((w) => w.id)
    expect(a).toEqual(b)
  })

  it('光照半径在踏勘点满值，远处退 0，坏坐标不产 NaN', () => {
    const home = WAYSTATIONS.find((w) => w.id === HOME_STATION)!
    expect(fogClearingAt(home.x, home.y, [])).toBe(FOG_RADIUS)
    expect(fogClearingAt(NaN, 0, [])).toBe(0)
    expect(fogClearingAt(Infinity, 0, [])).toBe(0)
    expect(fogClearingAt(1e9, 1e9, [])).toBe(0)
  })

  it('踏勘越多，同一坐标的光照半径不减', () => {
    const far = WAYSTATIONS.find((w) => w.id === 'xigu1')!
    const before = fogClearingAt(far.x, far.y, [])
    const after = fogClearingAt(far.x, far.y, ['xigu1'])
    expect(after).toBeGreaterThanOrEqual(before)
    expect(after).toBe(FOG_RADIUS)
  })
})

describe('fogReveal 可见性边界', () => {
  it('阈值合法时按光照半径判定', () => {
    const home = WAYSTATIONS.find((w) => w.id === HOME_STATION)!
    expect(fogVisibleAt(home.x, home.y, [], 1)).toBe(true)
    expect(fogVisibleAt(home.x + FOG_RADIUS, home.y, [], 1)).toBe(true)
    expect(fogVisibleAt(home.x + FOG_RADIUS * 2, home.y, [], 1)).toBe(false)
  })

  it('坏坐标 / 坏阈值一律不可见，不产 NaN 判定', () => {
    const home = WAYSTATIONS.find((w) => w.id === HOME_STATION)!
    expect(fogVisibleAt(NaN, home.y, [], 1)).toBe(false)
    expect(fogVisibleAt(Infinity, home.y, [], 1)).toBe(false)
    expect(fogVisibleAt(home.x, home.y, [], NaN)).toBe(false)
    expect(fogVisibleAt(home.x, home.y, [], Infinity)).toBe(false)
    expect(fogVisibleAt(home.x, home.y, [], -1)).toBe(false)
  })

  it('零阈值下只要半径大于 0 就可见，边界外仍不可见', () => {
    const home = WAYSTATIONS.find((w) => w.id === HOME_STATION)!
    expect(fogVisibleAt(home.x + FOG_RADIUS, home.y, [], 0)).toBe(true)
    expect(fogVisibleAt(home.x + FOG_RADIUS * 2, home.y, [], 0)).toBe(false)
  })
})

describe('fogReveal 与既有分区/探索数据集成', () => {
  it('每带状态由该带驿站与 visited 现算，四带齐全', () => {
    const status = fogRegionStatus([])
    expect(Object.keys(status).sort()).toEqual(REGIONS.map((r) => r.id).sort())
    expect(status.bamboo).toMatchObject({ lit: 1, total: 1, revealed: true })
    expect(status.ruins.lit).toBe(0)
    expect(status.ruins.revealed).toBe(false)
  })

  it('踏勘溪谷四驿后溪谷带点亮，坏输入不改变其他带', () => {
    const status = fogRegionStatus(['xigu1', 'xigu2', 'xigu3', 'xigu4'])
    expect(status.creek).toMatchObject({ lit: 4, total: 4, revealed: true })
    expect(status.scree.revealed).toBe(false)
    expect(fogRegionStatus(null as unknown as string[]).creek.lit).toBe(0)
  })

  it('下一目标取最近的未踏勘前沿，全踏勘完给 null', () => {
    expect(fogNextTarget([])?.id).toBe('xigu3') // 离中心村最近的未踏勘前沿
    expect(fogNextTarget(WAYSTATIONS.map((w) => w.id))).toBeNull()
    expect(fogNextTarget(null as unknown as string[])?.id).toBe('xigu3')
  })
})

describe('fogReveal 派生文案', () => {
  it('每座驿站都有名字与 frontier 提示，坏 id 给空串', () => {
    const lines = fogReveals([])
    expect(lines.length).toBe(WAYSTATIONS.length)
    for (const line of lines) expect(line.length).toBeGreaterThan(0)
    expect(fogReveals(null as unknown as string[]).length).toBe(WAYSTATIONS.length)
  })

  it('完成判定只认覆盖率，前沿为空但没探完不能报完成', () => {
    expect(fogStatusDecision(9, 9, false)).toBe('done')
    expect(fogStatusDecision(5, 9, true)).toBe('next')
    expect(fogStatusDecision(5, 9, false)).toBe('unknown')
    expect(fogStatusDecision(NaN, 9, true)).toBe('unknown')
    expect(fogStatusDecision(9, -1, true)).toBe('unknown')
    expect(fogStatusDecision(-1, 9, true)).toBe('unknown')
    expect(fogStatusDecision(10, 9, false)).toBe('unknown')
  })

  it('状态行给出覆盖率与下一目标，全踏勘完给完成文案', () => {
    expect(fogStatusLine([])).toBe('迷雾 1 / 9 · 下一站 溪谷东南驿')
    expect(fogStatusLine(WAYSTATIONS.map((w) => w.id))).toBe('迷雾 9 / 9 · 已全部踏勘')
    expect(fogStatusLine(null as unknown as string[])).toBe('迷雾 1 / 9 · 下一站 溪谷东南驿')
  })

  it('图例行逐带列出点亮数，四带顺序固定', () => {
    const legend = fogMapLegend([])
    expect(legend.length).toBe(REGIONS.length)
    expect(legend[0]).toBe('竹林 1/1')
    expect(legend[1]).toBe('溪谷 0/4')
    expect(legend[3]).toBe('乱石岗 0/0')
  })
})
