import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapViewRect } from '../client/ui/minimapViewBox'
import { MAP_H, MAP_W } from '../shared/constants'

// 变异硬化：小地图框与镜头尺寸的 0 下界（0 为坏值，小于 1 的正值为合法值）、
// 视口越出全图边界时按 0 夹取（不是 1），以及越出全图东/南边界后整框为零宽/零高。
const ZERO = { x: 0, y: 0, w: 0, h: 0 }
const FULL = { x: 0, y: 0, w: MAP_W, h: MAP_H } as Rect

describe('minimapViewBox 变异硬化', () => {
  it('小地图框为空时返回零框，不抛错', () => {
    expect(minimapViewRect(null as unknown as Rect, 0, 0, 10, 10)).toEqual(ZERO)
  })

  it('小地图框宽为 0 时返回零框，不能露出高度不为 0 的残框', () => {
    expect(minimapViewRect({ x: 0, y: 0, w: 0, h: 100 } as Rect, 0, 0, 10, 10)).toEqual(ZERO)
  })

  it('小地图框高为 0 时返回零框', () => {
    expect(minimapViewRect({ x: 0, y: 0, w: 100, h: 0 } as Rect, 0, 0, 10, 10)).toEqual(ZERO)
  })

  it('小于 1 像素的小地图框宽、框高仍按真实比例计算', () => {
    expect(minimapViewRect({ x: 0, y: 0, w: 0.5, h: 100 } as Rect, 0, 0, MAP_W, MAP_H).w).toBeCloseTo(0.5, 9)
    expect(minimapViewRect({ x: 0, y: 0, w: 100, h: 0.5 } as Rect, 0, 0, MAP_W, MAP_H).h).toBeCloseTo(0.5, 9)
  })

  it('镜头视口宽或高为 0 时返回零框', () => {
    expect(minimapViewRect(FULL, 0, 0, 0, 10)).toEqual(ZERO)
    expect(minimapViewRect(FULL, 0, 0, 10, 0)).toEqual(ZERO)
  })

  it('小于 1 步的镜头视口仍按真实尺寸画框', () => {
    expect(minimapViewRect(FULL, 0, 0, 0.5, 0.5).w).toBeCloseTo(0.5, 9)
    expect(minimapViewRect(FULL, 0, 0, 0.5, 0.5).h).toBeCloseTo(0.5, 9)
  })

  it('镜头越过西边界时夹到 0，不是 1', () => {
    const b = minimapViewRect(FULL, -100, 0, 500, MAP_H)
    expect(b.x).toBe(0)
    expect(b.w).toBe(400)
  })

  it('镜头越过北边界时夹到 0，不是 1', () => {
    const b = minimapViewRect(FULL, 0, -100, MAP_W, 500)
    expect(b.y).toBe(0)
    expect(b.h).toBe(400)
  })

  it('镜头整个在东边界之外时框宽为 0', () => {
    expect(minimapViewRect(FULL, -500, 0, 100, 100).w).toBe(0)
  })

  it('镜头整个在南边界之外时框高为 0', () => {
    expect(minimapViewRect(FULL, 0, -500, 100, 100).h).toBe(0)
  })
})
