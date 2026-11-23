import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W } from '../shared/constants'
import { Y_SCALE } from '../client/render/project'
import {
  RIM_BAKE_TILE, RIM_DEPTH, rimBakeTiles, rimCameraBounds, rimProfile, rimRidge, rimRocks,
} from '../client/render/rim'

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const LEN = 2400 + RIM_DEPTH * 2

describe('rimProfile', () => {
  it('从 0 铺到 len —— 少一头四角就漏出黑底', () => {
    const pts = rimProfile(LEN, makeRng(11))
    expect(pts[0].t).toBe(0)
    expect(pts[pts.length - 1].t).toBe(LEN)
  })

  it('外沿永远在图外 —— o 探进负数就等于把石头画在能走的地上', () => {
    const pts = rimProfile(LEN, makeRng(11))
    for (const p of pts) expect(p.o).toBeGreaterThan(0)
  })

  it('外沿不超出带宽 —— 超出去就顶穿摄像机边界，露出 Phaser 的黑底', () => {
    const pts = rimProfile(LEN, makeRng(11))
    for (const p of pts) expect(p.o).toBeLessThanOrEqual(RIM_DEPTH)
  })

  it('t 单调不回头 —— 回头的轮廓自交，填出来是一团打结的石头', () => {
    const pts = rimProfile(LEN, makeRng(11))
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i].t).toBeGreaterThan(pts[i - 1].t)
    }
  })

  it('起伏够大才读得出是崖 —— 平直的外沿读作一条色带', () => {
    const pts = rimProfile(LEN, makeRng(11))
    const os = pts.map((p) => p.o)
    expect(Math.max(...os) - Math.min(...os)).toBeGreaterThan(RIM_DEPTH * 0.3)
  })

  it('采样密度跟着长度走 —— 2400 长的边上至少几十个折点', () => {
    expect(rimProfile(LEN, makeRng(11)).length).toBeGreaterThan(40)
  })

  it('同种子同结果 —— 每次刷新谷壁长得一样', () => {
    const a = rimProfile(LEN, makeRng(11))
    const b = rimProfile(LEN, makeRng(11))
    expect(b).toEqual(a)
  })

  it('非有限长度不产出 NaN 轮廓', () => {
    for (const len of [NaN, Infinity, -Infinity]) {
      const pts = rimProfile(len, makeRng(11))
      expect(pts.length).toBeGreaterThanOrEqual(1)
      for (const p of pts) expect(Number.isFinite(p.t) && Number.isFinite(p.o)).toBe(true)
    }
  })
})

describe('rimRidge', () => {
  const ridge = (lo = 0.6, hi = 0.8) => rimRidge(LEN, makeRng(31), lo, hi, 0.4)

  it('整条山脊都落在给的区间里 —— 越界的话近山会盖到崖顶上，'
    + '或者顶穿摄像机边界', () => {
    for (const p of ridge()) {
      expect(p.o).toBeGreaterThanOrEqual(RIM_DEPTH * 0.6 - 1e-6)
      expect(p.o).toBeLessThanOrEqual(RIM_DEPTH * 0.8 + 1e-6)
    }
  })

  it('从 0 铺到 len', () => {
    const pts = ridge()
    expect(pts[0].t).toBe(0)
    expect(pts[pts.length - 1].t).toBe(LEN)
  })

  it('起伏比崖脊缓 —— 照搬崖脊那套参数的话两层长得一模一样，'
    + '读作重影而不是纵深', () => {
    const cliff = rimProfile(LEN, makeRng(11))
    const far = ridge()
    const wiggle = (pts: { t: number; o: number }[]): number => {
      let sum = 0
      for (let i = 1; i < pts.length; i++) sum += Math.abs(pts[i].o - pts[i - 1].o)
      return sum / (pts.length - 1)
    }
    expect(wiggle(far)).toBeLessThan(wiggle(cliff))
  })

  it('两层用不同的相位就长得不一样 —— 同相位的两层是平移的同一条线', () => {
    const a = rimRidge(LEN, makeRng(31), 0.6, 0.8, 0.4)
    const b = rimRidge(LEN, makeRng(31), 0.6, 0.8, 1.7)
    expect(b.some((p, i) => Math.abs(p.o - a[i].o) > 4)).toBe(true)
  })

  it('同种子同结果', () => {
    expect(ridge()).toEqual(ridge())
  })

  it('非有限长度/相位不产出 NaN 轮廓', () => {
    for (const len of [NaN, Infinity, -Infinity]) {
      const pts = rimRidge(len, makeRng(31), 0.6, 0.8, 0.4)
      expect(pts.length).toBeGreaterThanOrEqual(1)
      for (const p of pts) expect(Number.isFinite(p.t) && Number.isFinite(p.o)).toBe(true)
    }
    for (const phase of [NaN, Infinity, -Infinity]) {
      const pts = rimRidge(LEN, makeRng(31), 0.6, 0.8, phase)
      for (const p of pts) expect(Number.isFinite(p.o)).toBe(true)
    }
  })
})

describe('rimRocks', () => {
  it('整块石头都在图外 —— 探进来一半就成了「站在石头里」', () => {
    for (const r of rimRocks(LEN, makeRng(29))) {
      expect(r.o - r.r).toBeGreaterThanOrEqual(0)
    }
  })

  it('石心不超出带宽 —— 画到摄像机边界外面是白费', () => {
    for (const r of rimRocks(LEN, makeRng(29))) {
      expect(r.o).toBeLessThanOrEqual(RIM_DEPTH)
    }
  })

  it('沿边铺满 —— 两头都要有，否则四角是光板', () => {
    const rocks = rimRocks(LEN, makeRng(29))
    expect(Math.min(...rocks.map((r) => r.t))).toBeLessThan(LEN * 0.06)
    expect(Math.max(...rocks.map((r) => r.t))).toBeGreaterThan(LEN * 0.94)
  })

  it('同种子同结果', () => {
    expect(rimRocks(LEN, makeRng(29))).toEqual(rimRocks(LEN, makeRng(29)))
  })

  it('非有限长度不抛错也不产出 NaN 石头', () => {
    for (const len of [NaN, Infinity, -Infinity]) {
      const rocks = rimRocks(len, makeRng(29))
      expect(rocks.length).toBeGreaterThanOrEqual(4)
      for (const r of rocks) {
        expect(Number.isFinite(r.t) && Number.isFinite(r.o) && Number.isFinite(r.r)).toBe(true)
      }
    }
  })
})

describe('rimCameraBounds', () => {
  const b = rimCameraBounds({ width: MAP_W, height: MAP_H })

  it('把谷壁圈进去 —— 不放宽的话走到边上谷壁全在镜头外，等于没画', () => {
    expect(b.x).toBe(-RIM_DEPTH)
    expect(b.w).toBe(MAP_W + RIM_DEPTH * 2)
  })

  it('纵向压过 Y_SCALE —— 摄像机活在投影空间，边界不压就放得太宽', () => {
    expect(b.y).toBeCloseTo(-RIM_DEPTH * Y_SCALE)
    expect(b.h).toBeCloseTo((MAP_H + RIM_DEPTH * 2) * Y_SCALE)
  })
})

describe('rimBakeTiles', () => {
  const map = { width: MAP_W, height: MAP_H }
  const tiles = rimBakeTiles(map)
  const b = rimCameraBounds(map)

  it('每块边长不超过 2048 —— 一整张 10120 宽的贴图在手机上建不出来，进游戏就黑屏', () => {
    expect(tiles.length).toBeGreaterThan(0)
    for (const t of tiles) {
      expect(t.w).toBeLessThanOrEqual(RIM_BAKE_TILE)
      expect(t.h).toBeLessThanOrEqual(RIM_BAKE_TILE)
    }
  })

  it('只烤四条边带，图中间不开贴图 —— 否则显存是整图那么大', () => {
    const area = tiles.reduce((s, t) => s + t.w * t.h, 0)
    expect(area).toBeLessThan(b.w * b.h * 0.15)
  })

  it('四条带盖满摄像机边界内图外的部分，块与块不重叠', () => {
    const inside = (x: number, y: number) => tiles.filter(
      (t) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h,
    ).length
    const H = MAP_H * Y_SCALE
    // 四角、四边中点（图外一侧）、以及谷内投影那一条
    const probes: [number, number][] = [
      [b.x, b.y], [b.x + b.w - 1, b.y + b.h - 1], [b.x, b.y + b.h - 1], [b.x + b.w - 1, b.y],
      [MAP_W / 2, -1], [MAP_W / 2, H], [-1, H / 2], [MAP_W, H / 2],
      [MAP_W / 2, 20], [MAP_W / 2, H - 20], [34, H / 2], [MAP_W - 34, H / 2],
    ]
    for (const [x, y] of probes) expect(inside(x, y), `(${x}, ${y})`).toBe(1)
    expect(inside(MAP_W / 2, H / 2)).toBe(0)
  })
})
