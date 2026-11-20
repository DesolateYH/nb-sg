import { describe, it, expect, vi } from 'vitest'
import type Phaser from 'phaser'
import { drawWeather, rainTilt } from '../client/render/weather'
import { windAt } from '../client/render/ambient'
import type { Weather } from '../shared/weather'

describe('rainTilt — 雨丝倾角跟随全局风（demo 自创）', () => {
  it('往右吹的风让雨丝往右下斜，倾角有界', () => {
    const tilt = rainTilt(windAt(10))
    expect(tilt).toBeGreaterThan(0)
    expect(tilt).toBeLessThanOrEqual(0.6)
    expect(tilt).toBeGreaterThanOrEqual(-0.6)
  })

  it('横风越大越斜，但阵风强弱不影响方向', () => {
    expect(rainTilt({ x: 0, y: 10, gust: 1 })).toBe(0)
    expect(rainTilt({ x: 10, y: 10, gust: 1 })).toBeGreaterThan(rainTilt({ x: 3, y: 10, gust: 1 }))
    expect(rainTilt({ x: 10, y: 10, gust: 0.5 }))
      .toBeCloseTo(rainTilt({ x: 10, y: 10, gust: 1.5 }), 9)
  })

  it('不传风/非有限分量退化成竖直雨，不把 NaN 送进 Graphics', () => {
    expect(rainTilt(undefined as never)).toBe(0)
    expect(rainTilt({ x: NaN, y: 1, gust: 1 })).toBe(0)
    expect(rainTilt({ x: 1, y: Infinity, gust: 1 })).toBe(0)
  })
})

/** 只记录 Graphics 调用 */
function recorder() {
  return {
    clear: vi.fn(), lineStyle: vi.fn(), lineBetween: vi.fn(),
    fillStyle: vi.fn(), fillCircle: vi.fn(), strokeEllipse: vi.fn(), fillEllipse: vi.fn(),
  }
}

const rain: Weather = { id: 'rain', strength: 1 }

describe('drawWeather 的雨丝方向', () => {
  it('有风时雨丝朝风去的方向斜 —— 旧代码写死 -0.28，与风相反', () => {
    const g = recorder()
    drawWeather(g as unknown as Phaser.GameObjects.Graphics,
      rain, 1000, 800, 600, windAt(0))
    const lines = g.lineBetween.mock.calls
    // 线里有雨丝也有地上的溅点椭圆；雨丝的终点 y 大于起点 y
    const streaks = lines.filter((a) => (a[3] as number) > (a[1] as number))
    expect(streaks.length).toBeGreaterThan(0)
    // 雨丝横向必须顺风往右走（终点 x > 起点 x）
    expect(streaks.every((a) => (a[2] as number) > (a[0] as number))).toBe(true)
  })

  it('不传风时仍用原来的固定倾角，画法不变', () => {
    const g = recorder()
    drawWeather(g as unknown as Phaser.GameObjects.Graphics, rain, 1000, 800, 600)
    const streaks = g.lineBetween.mock.calls.filter((a) => (a[3] as number) > (a[1] as number))
    expect(streaks.length).toBeGreaterThan(0)
    expect(streaks.every((a) => (a[2] as number) < (a[0] as number))).toBe(true)
  })
})
