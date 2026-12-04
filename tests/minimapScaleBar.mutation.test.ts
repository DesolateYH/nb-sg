import { describe, expect, it } from 'vitest'
import { minimapScaleBar } from '../client/ui/minimapScaleBar'
import { MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

// 变异硬化：钉住比例尺的零值守门、X/Y 轴比例、取整方向与有限性兜底。
const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }
const ZERO = { x: 0, y: 0, px: 0, label: '' }

describe('minimapScaleBar — 变异硬化', () => {
  it('零步长返回空比例尺，不画「0 步」', () => {
    expect(minimapScaleBar(RECT, 0)).toEqual(ZERO)
  })

  it('零宽小地图返回空比例尺', () => {
    expect(minimapScaleBar({ x: 100, y: 20, w: 0, h: 168 }, 1000)).toEqual(ZERO)
  })

  it('零高小地图返回空比例尺', () => {
    expect(minimapScaleBar({ x: 100, y: 20, w: 168, h: 0 }, 1000)).toEqual(ZERO)
  })

  it('非方形小地图：条长按宽度 w 换算，不按高度 h', () => {
    const r: Rect = { x: 0, y: 0, w: 168, h: 84 }
    const b = minimapScaleBar(r, 4800)
    expect(b.px).toBeCloseTo((4800 / MAP_W) * 168)
    expect(b.px).toBeCloseTo(84)
  })

  it('条的 y 紧贴小地图下缘之外 8px（精确相等，不只是 >=）', () => {
    const b = minimapScaleBar(RECT, 1000)
    expect(b.y).toBe(RECT.y + RECT.h + 8)
  })

  it('步数标签四舍五入（1000.6 → 1001，1000.4 → 1000）', () => {
    expect(minimapScaleBar(RECT, 1000.6).label).toBe('1001 步')
    expect(minimapScaleBar(RECT, 1000.4).label).toBe('1000 步')
  })

  it('坐标相加溢出成 Infinity 时整条比例尺退化为空，而不是把 Infinity 当 y', () => {
    const r: Rect = { x: 0, y: 1e308, w: 10, h: 1e308 }
    expect(minimapScaleBar(r, 1000)).toEqual(ZERO)
  })
})
