import { describe, expect, it } from 'vitest'
import { minimapGridCell, minimapGridLines } from '../client/ui/minimapGrid'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapGridLines — 小地图上的内部方格线', () => {
  it('8×8 格有 7 条内部竖线与 7 条内部横线，位置按小地图框换算', () => {
    const g = minimapGridLines(RECT)
    expect(g.xs).toHaveLength(7)
    expect(g.ys).toHaveLength(7)
    expect(g.xs[0]).toBeCloseTo(RECT.x + RECT.w / 8)
    expect(g.ys[6]).toBeCloseTo(RECT.y + (RECT.h * 7) / 8)
  })

  it('坏小地图框返回空线组', () => {
    expect(minimapGridLines({ x: 0, y: 0, w: 0, h: 168 })).toEqual({ xs: [], ys: [] })
  })
})

describe('minimapGridCell — 某一格在小地图上的矩形', () => {
  it('A1 是小地图左上角的第一格，宽高各为八分之一', () => {
    const c = minimapGridCell('A1', RECT)
    expect(c!.x).toBeCloseTo(RECT.x)
    expect(c!.y).toBeCloseTo(RECT.y)
    expect(c!.w).toBeCloseTo(RECT.w / 8)
    expect(c!.h).toBeCloseTo(RECT.h / 8)
  })

  it('H8 落在右下角，非法编号返回 null', () => {
    const c = minimapGridCell('H8', RECT)
    expect(c!.x).toBeCloseTo(RECT.x + (RECT.w * 7) / 8)
    expect(c!.y).toBeCloseTo(RECT.y + (RECT.h * 7) / 8)
    expect(minimapGridCell('Z9', RECT)).toBeNull()
  })
})
