import { describe, expect, it } from 'vitest'
import { miniBlipPoint } from '../client/render/minimap'
import { MAP_H, MAP_W } from '../shared/constants'

/**
 * 小地图上的点必须落在小地图方框内。怪/玩家/掉落的世界坐标来自快照与插值，
 * 贴边外推或坏快照可能给出超出 [0,MAP] 的坐标 —— 不夹的话那个点画到小地图
 * 外面，压到 HUD 面板或飞出屏幕。夹取只改越界点，图内的点一个像素都不动。
 */

const rect = { x: 100, y: 20, w: 168, h: 168 }

describe('miniBlipPoint', () => {
  it('图内的点位置不变，仍是正投影', () => {
    expect(miniBlipPoint(MAP_W / 2, MAP_H / 2, rect))
      .toEqual({ x: 100 + 84, y: 20 + 84 })
  })

  it('四个角正好落在小地图四角', () => {
    expect(miniBlipPoint(0, 0, rect)).toEqual({ x: 100, y: 20 })
    expect(miniBlipPoint(MAP_W, MAP_H, rect)).toEqual({ x: 268, y: 188 })
  })

  it('越界坐标夹回方框边缘，不画到小地图外', () => {
    expect(miniBlipPoint(MAP_W + 500, -100, rect)).toEqual({ x: 268, y: 20 })
    expect(miniBlipPoint(-999, MAP_H * 2, rect)).toEqual({ x: 100, y: 188 })
  })

  it('非有限坐标逐轴退化到方框边缘，不产出 NaN 像素', () => {
    expect(miniBlipPoint(NaN, NaN, rect)).toEqual({ x: 100, y: 20 })
    // 只有一个轴坏时另一轴仍照常投影，不能被一起拖到原点
    expect(miniBlipPoint(NaN, 100, rect).x).toBe(100)
    expect(miniBlipPoint(100, Infinity, rect).y).toBe(20)
  })
})
