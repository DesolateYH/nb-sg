import { describe, it, expect, vi } from 'vitest'
import type Phaser from 'phaser'
import { drawWeather, weatherVeil } from '../client/render/weather'
import type { Weather } from '../shared/weather'

/**
 * 只记录调用的 Graphics 替身。
 *
 * drawWeather 只用到这几个方法；真 Graphics 需要 canvas，
 * 而这一层本来就是纯几何计算，没有理由为了单测把它拖进浏览器环境。
 */
function recorder() {
  const g = {
    clear: vi.fn(),
    lineStyle: vi.fn(),
    lineBetween: vi.fn(),
    fillStyle: vi.fn(),
    fillCircle: vi.fn(),
    strokeEllipse: vi.fn(),
    fillEllipse: vi.fn(),
  }
  return g
}

const w = (id: Weather['id'], strength = 1): Weather => ({ id, strength })

/** 所有调用参数里不能出现 NaN —— NaN 坐标画不出任何东西，只会静默变垃圾 */
function expectNoNaN(g: ReturnType<typeof recorder>): void {
  for (const name of [
    'lineBetween', 'fillCircle', 'strokeEllipse', 'fillEllipse',
  ] as const) {
    for (const call of g[name].mock.calls) {
      for (const arg of call) {
        expect(Number.isFinite(arg), `${name} 收到非有限参数 ${arg}`).toBe(true)
      }
    }
  }
}

const graphics = (g: ReturnType<typeof recorder>): Phaser.GameObjects.Graphics =>
  g as unknown as Phaser.GameObjects.Graphics

describe('drawWeather 的零尺寸视口', () => {
  /**
   * 画布被隐藏、或容器在布局中还没量出宽度的那一帧，(vw, vh) 会是 0。
   * 这时 `% vw` / `% vh` 得到 NaN，之后每一根雨丝、每一颗沙粒都带着
   * NaN 坐标进 Graphics —— 不会抛错，只会静默画出一层垃圾。
   * 正确行为是整层跳过：这一帧本来就看不到。
   */
  it('0×0 视口下画雨不产生任何线段', () => {
    const g = recorder()
    drawWeather(graphics(g), w('rain'), 0, 0, 0)
    expect(g.lineBetween).not.toHaveBeenCalled()
    expect(g.fillCircle).not.toHaveBeenCalled()
    expectNoNaN(g)
  })

  it('0×0 视口下画扬尘不产生任何沙粒', () => {
    const g = recorder()
    drawWeather(graphics(g), w('dust'), 0, 0, 0)
    expect(g.fillCircle).not.toHaveBeenCalled()
    expect(g.lineBetween).not.toHaveBeenCalled()
    expectNoNaN(g)
  })

  it('0×0 视口下画雾不产生任何雾团', () => {
    const g = recorder()
    drawWeather(graphics(g), w('fog'), 0, 0, 0)
    expect(g.fillEllipse).not.toHaveBeenCalled()
    expectNoNaN(g)
  })

  it('正常 800×600 仍然画 —— 不能因为加了守卫就整层消失', () => {
    const g = recorder()
    drawWeather(graphics(g), w('rain'), 0, 800, 600)
    expect(g.lineBetween).toHaveBeenCalled()
    expectNoNaN(g)
  })
})

describe('weatherVeil', () => {
  it('未知天气 id 退化成晴罩，不抛错也不返回 undefined 颜色', () => {
    const bad = ['storm', 'toString', '__proto__'] as unknown as Weather['id'][]
    for (const id of bad) {
      expect(() => weatherVeil({ id, strength: 1 })).not.toThrow()
      const v = weatherVeil({ id, strength: 1 })
      expect(v.color, `${id} color`).toBe(0x000000)
      expect(v.alpha, `${id} alpha`).toBe(0)
    }
  })
})
