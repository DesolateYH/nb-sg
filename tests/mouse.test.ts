import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W } from '../shared/constants'
import { clampToMap } from '../client/input/Mouse'

describe('clampToMap', () => {
  it('图内的点原样放行', () => {
    expect(clampToMap(1200, 800)).toEqual({ x: 1200, y: 800 })
  })

  it('点到谷壁上要钳回图内 —— 摄像机放宽之后图外是能点到的，'
    + '不钳的话落点标记会画在崖上，而角色只走到墙根', () => {
    expect(clampToMap(-140, MAP_H + 200).x).toBe(0)
    expect(clampToMap(-140, MAP_H + 200).y).toBe(MAP_H)
    expect(clampToMap(MAP_W + 90, -30)).toEqual({ x: MAP_W, y: 0 })
  })
})
