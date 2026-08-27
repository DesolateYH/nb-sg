import { describe, it, expect } from 'vitest'
import { MAX_BAKE_TILE, tileGrid } from '../client/render/tiles'
import { MAP_H, MAP_W } from '../shared/constants'
import { Y_SCALE } from '../client/render/project'

describe('tileGrid', () => {
  it('小于上限时只切一块，就是整张图', () => {
    expect(tileGrid(1000, 800, 2048)).toEqual([{ x: 0, y: 0, w: 1000, h: 800 }])
  })

  it('每一块的边长都不超过上限', () => {
    for (const [w, h] of [[4800, 2880], [9000, 400], [2400, 1440], [8193, 8193]]) {
      for (const t of tileGrid(w, h, 2048)) {
        expect(t.w, `${w}×${h} 切出 ${t.w}`).toBeLessThanOrEqual(2048)
        expect(t.h, `${w}×${h} 切出 ${t.h}`).toBeLessThanOrEqual(2048)
      }
    }
  })

  it('块与块之间不重叠、不留缝，并集正好是整张图', () => {
    const w = 4800
    const h = 2880
    const tiles = tileGrid(w, h, 2048)
    // 用面积和判无重叠+无缝：只有恰好铺满时两者才同时成立
    const area = tiles.reduce((a, t) => a + t.w * t.h, 0)
    expect(area).toBe(w * h)
    // 每一块都在图内
    for (const t of tiles) {
      expect(t.x).toBeGreaterThanOrEqual(0)
      expect(t.y).toBeGreaterThanOrEqual(0)
      expect(t.x + t.w).toBeLessThanOrEqual(w)
      expect(t.y + t.h).toBeLessThanOrEqual(h)
    }
    // 左上角与右下角各有一块压着图角
    expect(tiles.some((t) => t.x === 0 && t.y === 0)).toBe(true)
    expect(tiles.some((t) => t.x + t.w === w && t.y + t.h === h)).toBe(true)
  })

  it('尺寸尽量均匀 —— 不留 4096 + 704 那种碎条', () => {
    const tiles = tileGrid(4800, 2880, 2048)
    const ws = [...new Set(tiles.map((t) => t.w))]
    expect(Math.max(...ws) - Math.min(...ws)).toBeLessThanOrEqual(1)
  })

  it('坐标与边长都是整数 —— 半像素会在块的接缝上留一条亮线', () => {
    for (const t of tileGrid(4801, 2881, 2048)) {
      for (const v of [t.x, t.y, t.w, t.h]) expect(Number.isInteger(v)).toBe(true)
    }
  })

  it('上限比图还小 1px 时也不会切出 0 宽的块', () => {
    for (const t of tileGrid(100, 100, 99)) {
      expect(t.w).toBeGreaterThan(0)
      expect(t.h).toBeGreaterThan(0)
    }
  })
})

describe('当前这张图的烤制块数', () => {
  it('MAX_BAKE_TILE 不超过 2048 —— 这是 WebGL 实现里普遍保得住的那一档', () => {
    expect(MAX_BAKE_TILE).toBeLessThanOrEqual(2048)
  })

  it('巴郡东郊按投影后的尺寸切出来的块，每块都开得出来', () => {
    const tiles = tileGrid(MAP_W, Math.round(MAP_H * Y_SCALE), MAX_BAKE_TILE)
    expect(tiles.length).toBeGreaterThan(0)
    for (const t of tiles) {
      expect(t.w).toBeLessThanOrEqual(MAX_BAKE_TILE)
      expect(t.h).toBeLessThanOrEqual(MAX_BAKE_TILE)
    }
  })
})
