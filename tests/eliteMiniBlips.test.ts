import { describe, expect, it } from 'vitest'
import { eliteMiniBlips } from '../client/ui/eliteMiniBlips'
import { MAP_W, MAP_H } from '../shared/constants'
import type { Rect } from '../client/ui/hudLayout'

const RECT: Rect = { x: 10, y: 10, w: 168, h: 168 }
const mob = (x: number, y: number, elite: boolean, dead = false) => ({ x, y, elite, dead })

describe('eliteMiniBlips — 小地图上的守关精英标记', () => {
  it('只画活着的精英，按世界坐标投影进方框', () => {
    const mobs = [mob(100, 200, true), mob(300, 400, false), mob(500, 600, true, true)]
    const b = eliteMiniBlips(mobs, RECT)
    expect(b).toHaveLength(1)
    expect(b[0].x).toBeCloseTo(RECT.x + (100 / MAP_W) * RECT.w)
    expect(b[0].y).toBeCloseTo(RECT.y + (200 / MAP_H) * RECT.h)
  })

  it('越界坐标夹在方框内，坏坐标的怪跳过', () => {
    const mobs = [mob(-100, MAP_H + 500, true), mob(NaN, 100, true), mob(Infinity, 100, true)]
    const b = eliteMiniBlips(mobs, RECT)
    expect(b).toHaveLength(1)
    expect(b[0].x).toBeGreaterThanOrEqual(RECT.x)
    expect(b[0].x).toBeLessThanOrEqual(RECT.x + RECT.w)
  })

  it('没有精英 / 坏方框返回空数组', () => {
    expect(eliteMiniBlips([mob(1, 1, false)], RECT)).toEqual([])
    expect(eliteMiniBlips([mob(1, 1, true)], { x: 0, y: 0, w: 0, h: 10 })).toEqual([])
  })
})
