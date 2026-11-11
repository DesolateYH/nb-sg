import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W } from '../shared/constants'
import { MINIMAP_MARGIN, MINIMAP_SIZE, PANEL, minimapRect, overlaps } from '../client/ui/hudLayout'
import { worldToMini } from '../client/render/minimap'

describe('minimapRect', () => {
  it('贴右上角 —— 左上是 HUD 面板、右下是任务栏，只剩这一个角', () => {
    const r = minimapRect(1280)
    expect(r).not.toBeNull()
    expect(r!.x + r!.w).toBe(1280 - MINIMAP_MARGIN)
    expect(r!.y).toBe(MINIMAP_MARGIN)
    expect(r!.w).toBe(MINIMAP_SIZE)
  })

  it('不压到 HUD 面板上', () => {
    const r = minimapRect(1280)!
    expect(overlaps(r, PANEL)).toBe(false)
  })

  it('窗口窄到放不下就不画 —— 硬塞会压在血条上，'
    + '而血条是比小地图重要得多的信息', () => {
    expect(minimapRect(420)).toBeNull()
  })

  it('刚好放得下的宽度上就该出现，不多留一格', () => {
    const need = PANEL.x + PANEL.w + MINIMAP_SIZE + MINIMAP_MARGIN * 2
    expect(minimapRect(need)).not.toBeNull()
    expect(minimapRect(need - 1)).toBeNull()
  })
})

describe('minimapRect 的安全区避让', () => {
  it('零安全区时与从前逐像素相同', () => {
    expect(minimapRect(1280, { top: 0, right: 0, bottom: 0, left: 0 }))
      .toEqual(minimapRect(1280))
  })

  it('右上角有刘海时整块跟着让开 —— 不让的话小地图有一角在刘海底下', () => {
    const r = minimapRect(1280, { top: 47, right: 30, bottom: 34, left: 0 })!
    expect(r.x + r.w).toBe(1280 - 30 - MINIMAP_MARGIN)
    expect(r.y).toBe(47 + MINIMAP_MARGIN)
  })

  it('安全区吃掉宽度之后放不下就不画', () => {
    expect(minimapRect(560, { top: 0, right: 120, bottom: 0, left: 120 })).toBeNull()
  })
})

describe('worldToMini', () => {
  const S = MINIMAP_SIZE

  it('四角对四角 —— 图边必须正好落在小地图的边上，'
    + '否则玩家贴着谷壁走时那个点还离边框有一截', () => {
    expect(worldToMini(0, 0, S)).toEqual({ x: 0, y: 0 })
    expect(worldToMini(MAP_W, MAP_H, S)).toEqual({ x: S, y: S })
  })

  it('中心村在正中', () => {
    const p = worldToMini(MAP_W / 2, MAP_H / 2, S)
    expect(p.x).toBeCloseTo(S / 2)
    expect(p.y).toBeCloseTo(S / 2)
  })

  it('不压 Y_SCALE —— 小地图是正投影的平面图，'
    + '压了的话正方形的图会画成扁的，读不出「离哪条边近」', () => {
    const a = worldToMini(600, 0, S)
    const b = worldToMini(0, 600, S)
    expect(a.x).toBeCloseTo(b.y)
  })

  it('非有限尺寸退化成原点 —— 坏尺寸不当 NaN 漏进坐标', () => {
    expect(worldToMini(10, 20, NaN)).toEqual({ x: 0, y: 0 })
    expect(worldToMini(10, 20, Infinity)).toEqual({ x: 0, y: 0 })
    expect(worldToMini(NaN, 20, S)).toEqual({ x: 0, y: 0 })
  })
})
