import { describe, it, expect } from 'vitest'
import { MAX_BAKE_TILE, TILE_MARGIN, tileGrid, tileWanted } from '../client/render/tiles'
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

  it('上限是小数时每块也不超过上限 —— 整数边长只能落到 floor(max)', () => {
    // 用 max 直接算块数会切出超过 max 的块：total=5、max=2.5 时
    // n=2、两块 3+2，其中 3 > 2.5。边长是整数，所以上限要按 floor(max) 算
    for (const max of [1.1, 1.5, 2.3, 2.5, 3.7, 5.5, 7.9]) {
      for (const [w, h] of [[5, 5], [10, 7], [13, 3]]) {
        for (const t of tileGrid(w, h, max)) {
          expect(t.w, `max=${max} ${w}×${h} 切出 ${t.w}`).toBeLessThanOrEqual(max)
          expect(t.h, `max=${max} ${w}×${h} 切出 ${t.h}`).toBeLessThanOrEqual(max)
        }
      }
    }
    // 与生产同量级的小数上限（800.5 等价于 800）
    for (const t of tileGrid(4800, 2880, 800.5)) {
      expect(t.w).toBeLessThanOrEqual(800.5)
      expect(t.h).toBeLessThanOrEqual(800.5)
    }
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

  it('max 不是有限值时退化成整张图 —— NaN 不能切出零块', () => {
    expect(tileGrid(10, 10, NaN)).toEqual([{ x: 0, y: 0, w: 10, h: 10 }])
  })

  it('max 为 0 时退化成整张图 —— 否则 n 是 Infinity，循环永远停不下来', () => {
    expect(tileGrid(100, 100, 0)).toEqual([{ x: 0, y: 0, w: 100, h: 100 }])
  })

  it('max 为负时退化成整张图', () => {
    expect(tileGrid(10, 10, -5)).toEqual([{ x: 0, y: 0, w: 10, h: 10 }])
  })

  it('宽高不合法时返回空 —— 负数会切出负宽块，NaN 切出零块，行为不一致', () => {
    expect(tileGrid(0, 100, 800)).toEqual([])
    expect(tileGrid(-10, 100, 800)).toEqual([])
    expect(tileGrid(100, 0, 800)).toEqual([])
    expect(tileGrid(100, -5, 800)).toEqual([])
    expect(tileGrid(NaN, 100, 800)).toEqual([])
    expect(tileGrid(100, NaN, 800)).toEqual([])
  })

  it('宽高 Infinity 时不死循环 —— splitAxis 的 n 会是 Infinity，循环到内存爆炸', () => {
    expect(tileGrid(Infinity, 100, 800)).toEqual([])
    expect(tileGrid(100, Infinity, 800)).toEqual([])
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

describe('tileWanted', () => {
  const t = { x: 100, y: 100, w: 200, h: 200 }
  const view = (x: number, y: number) => ({ x, y, right: x + 400, bottom: y + 300 })

  it('压在视野里的要', () => {
    expect(tileWanted(t, view(150, 150), 0)).toBe(true)
  })

  it('离得远的不要', () => {
    expect(tileWanted(t, view(5000, 5000), 0)).toBe(false)
  })

  it('刚好挨着算相交 —— 边上那一块不能等它露出来才烤', () => {
    // 视野右缘正好落在 tile 左缘上：margin 0 时不算（严格相交），
    // 给一点 margin 就该算
    expect(tileWanted(t, view(-300, 100), 0)).toBe(false)
    expect(tileWanted(t, view(-300, 100), 10)).toBe(true)
  })

  it('外扩之后覆盖面更大，不会更小', () => {
    for (let x = -2000; x < 2000; x += 137) {
      for (const m of [0, 200, 900]) {
        if (tileWanted(t, view(x, 0), 0)) expect(tileWanted(t, view(x, 0), m)).toBe(true)
      }
    }
  })

  it('外扩一屏时，走满一屏之内的块都已经在了', () => {
    // 视野 400×300，往右走 400 之后要用到的块，此刻就该已经被判为要
    const far = { x: 500, y: 100, w: 200, h: 200 }
    expect(tileWanted(far, view(0, 100), 0)).toBe(false)
    expect(tileWanted(far, view(0, 100), TILE_MARGIN)).toBe(true)
  })

  it('外扩非有限或负数时按 0 处理 —— NaN 会让所有块都不在，地面永远不烤', () => {
    expect(tileWanted(t, view(150, 150), NaN)).toBe(true)
    expect(tileWanted(t, view(150, 150), Infinity)).toBe(true)
    // 负外扩只会把视野缩得更小，退化成 0 不改变「远处不要」的结论
    expect(tileWanted(t, view(5000, 5000), -100)).toBe(false)
  })
})
