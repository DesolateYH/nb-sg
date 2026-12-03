import { describe, expect, it } from 'vitest'
import { minimapPickRef, minimapToWorld } from '../client/ui/minimapPick'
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

describe('minimapPickRef — 点选处所在的格号', () => {
  it('点在小地图正中是 E5，左上角是 A1', () => {
    expect(minimapPickRef(RECT.x + RECT.w / 2, RECT.y + RECT.h / 2, RECT)).toBe('E5')
    expect(minimapPickRef(RECT.x, RECT.y, RECT)).toBe('A1')
  })

  it('坏输入返回空串', () => {
    expect(minimapPickRef(NaN, 0, RECT)).toBe('')
  })
})
