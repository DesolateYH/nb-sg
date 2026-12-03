import { describe, expect, it } from 'vitest'
import { minimapPickBearingText, minimapPickCaption, minimapPickRef, minimapToWorld } from '../client/ui/minimapPick'
import { bearingLabel } from '../client/ui/navHints'
import { MAP_H, MAP_W } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 100, y: 20, w: 168, h: 168 }

describe('minimapToWorld — 小地图上的一点换算成世界坐标', () => {
  it('小地图正中对应全图正中', () => {
    const p = minimapToWorld(RECT.x + RECT.w / 2, RECT.y + RECT.h / 2, RECT)
    expect(p!.x).toBeCloseTo(MAP_W / 2)
    expect(p!.y).toBeCloseTo(MAP_H / 2)
  })

  it('左上角对应 (0,0)，右下角对应全图边角', () => {
    expect(minimapToWorld(RECT.x, RECT.y, RECT)).toEqual({ x: 0, y: 0 })
    const br = minimapToWorld(RECT.x + RECT.w, RECT.y + RECT.h, RECT)
    expect(br!.x).toBeCloseTo(MAP_W)
    expect(br!.y).toBeCloseTo(MAP_H)
  })

  it('点在框外时夹回全图边上，不越界', () => {
    const p = minimapToWorld(RECT.x - 50, RECT.y + RECT.h + 50, RECT)
    expect(p).toEqual({ x: 0, y: MAP_H })
  })

  it('坏输入或坏小地图框返回 null', () => {
    expect(minimapToWorld(NaN, 0, RECT)).toBeNull()
    expect(minimapToWorld(0, 0, { x: 0, y: 0, w: 0, h: 168 })).toBeNull()
  })
})

describe('minimapPickBearingText — 从所在位置去点选处的方位与距离', () => {
  it('点选处在正东时写出东向与直线步数', () => {
    // 所在位置 (0, 5400)；点选换回约 (5400, 5400)
    const px = RECT.x + (5400 / MAP_W) * RECT.w
    const py = RECT.y + (5400 / MAP_H) * RECT.h
    expect(minimapPickBearingText(px, py, RECT, 0, 5400)).toBe(`${bearingLabel(5400, 0)} · 约 5400 步`)
  })

  it('坏点选或坏坐标返回空串', () => {
    expect(minimapPickBearingText(NaN, 0, RECT, 0, 0)).toBe('')
    expect(minimapPickBearingText(RECT.x, RECT.y, RECT, NaN, 0)).toBe('')
  })
})

describe('minimapPickCaption — 点选处的「B4 格 · 位于全图西部」', () => {
  it('按点选换回的世界坐标写出格号与方位', () => {
    // 世界坐标 (1900, 3700) 对应的小地图像素
    const px = RECT.x + (1900 / MAP_W) * RECT.w
    const py = RECT.y + (3700 / MAP_H) * RECT.h
    expect(minimapPickCaption(px, py, RECT)).toBe('B4 格 · 位于全图西部')
  })

  it('坏点选返回空串', () => {
    expect(minimapPickCaption(NaN, 0, RECT)).toBe('')
  })
})

describe('minimapPickRef — 点选处所在的格号', () => {
  it('点在小地图正中是 E5，左上角是 A1', () => {
    expect(minimapPickRef(RECT.x + RECT.w / 2, RECT.y + RECT.h / 2, RECT)).toBe('E5')
    expect(minimapPickRef(RECT.x, RECT.y, RECT)).toBe('A1')
  })

  it('坏输入返回空串', () => {
    expect(minimapPickRef(NaN, 0, RECT)).toBe('')
  })
})
