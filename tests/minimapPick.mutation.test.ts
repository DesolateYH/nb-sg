import { describe, expect, it } from 'vitest'
import { minimapPickBearingText, minimapPickRef, minimapToWorld } from '../client/ui/minimapPick'
import { minimapDistanceText } from '../client/ui/minimapDistance'
import { minimapGridCell, minimapGridLines } from '../client/ui/minimapGrid'
import type { Rect } from '../client/ui/hudLayout'

// 变异硬化：点选换算的边界与轴向、距离取整、格线与格框的非方形轴比例与零高守门。
// R 取 9600×9600 的 1:1 框，点击像素即世界坐标，便于手算期望。
const R: Rect = { x: 0, y: 0, w: 9600, h: 9600 }

describe('minimapPick — 变异硬化', () => {
  it('同一点的方位与距离为空串，不输出「 · 约 0 步」', () => {
    expect(minimapPickBearingText(500, 500, R, 500, 500)).toBe('')
  })

  it('距离四舍五入到整步（1000.7 → 1001），不向下取整', () => {
    expect(minimapPickBearingText(1000.7, 0, R, 0, 0)).toBe('东 · 约 1001 步')
  })

  it('格号按 x 定列、y 定行（(1300,100) 是 B1，不是 A2）', () => {
    expect(minimapPickRef(1300, 100, R)).toBe('B1')
  })

  it('零高的小地图框无法换算：返回 null / 空串', () => {
    const flat: Rect = { x: 0, y: 0, w: 100, h: 0 }
    expect(minimapToWorld(1, 1, flat)).toBeNull()
    expect(minimapPickRef(1, 1, flat)).toBe('')
  })
})

describe('minimapDistance — 变异硬化', () => {
  it('步数文本四舍五入（571.6 → 572），不向下取整', () => {
    expect(minimapDistanceText(571.6, 0, 9600)).toBe('约 572 步')
  })
})

// 非方形框：X 与 Y 各按 w/MAP_W、h/MAP_H 缩放，格宽 1200 世界单位
const G: Rect = { x: 10, y: 20, w: 96, h: 48 }

describe('minimapGrid — 变异硬化', () => {
  it('非方形框：内部横线按 h 缩放、竖线按 w 缩放', () => {
    const { xs, ys } = minimapGridLines(G)
    expect(xs.length).toBe(7)
    expect(ys.length).toBe(7)
    expect(xs[0]).toBeCloseTo(10 + 1200 * (96 / 9600))
    expect(ys[0]).toBeCloseTo(20 + 1200 * (48 / 9600))
  })

  it('非方形框：格框的 x/y/w/h 分别按各自轴缩放（B2 的中心偏移 1200）', () => {
    const c = minimapGridCell('B2', G)
    expect(c).not.toBeNull()
    expect(c!.x).toBeCloseTo(10 + 1200 * (96 / 9600))
    expect(c!.y).toBeCloseTo(20 + 1200 * (48 / 9600))
    expect(c!.w).toBeCloseTo(1200 * (96 / 9600))
    expect(c!.h).toBeCloseTo(1200 * (48 / 9600))
  })

  it('零高的框不画格线、不给格框', () => {
    const flat: Rect = { x: 0, y: 0, w: 10, h: 0 }
    expect(minimapGridLines(flat)).toEqual({ xs: [], ys: [] })
    expect(minimapGridCell('A1', flat)).toBeNull()
  })
})
