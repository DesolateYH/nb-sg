import { describe, it, expect } from 'vitest'
import { insetOutline, waterOutline } from '../client/render/water'

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const X = 300
const Y = 620
const W = 300
const H = 40

function outline(seed = 4093, wobble = 9) {
  return waterOutline(X, Y, W, H, makeRng(seed), wobble)
}

describe('waterOutline', () => {
  it('点数够多才看得出起伏 —— 四个角点画出来还是个矩形', () => {
    expect(outline().length).toBeGreaterThan(20)
  })

  it('步长按长边缩放 —— 起伏的波长跟着水体尺寸走，不是点数跟着长度涨', () => {
    // 600px 长的水道不该有 50 个起伏。步长 = max(12, long/14)，
    // 所以长边上的采样数大致恒定（≈14），起伏波长与水体成比例
    const longEdgeSamples = (w: number): number =>
      waterOutline(0, 0, w, 40, makeRng(7)).filter((p) => Math.abs(p.y - 0) < 6).length
    expect(longEdgeSamples(600)).toBeLessThanOrEqual(16)
    expect(longEdgeSamples(1200)).toBeLessThanOrEqual(16)
    // 小水洼有下界兜着，不会只剩两三个点
    expect(waterOutline(0, 0, 60, 40, makeRng(7)).length).toBeGreaterThan(8)
  })

  it('起伏偏向内侧 —— 偏外会盖到岸上，而碰撞判定认的还是那个矩形', () => {
    // 抖动量 j = (rng()-0.6)*wobble，所以最多往外 0.4*wobble
    const pts = outline(4093, 9)
    const outward = 0.4 * 9 + 1e-9
    for (const p of pts) {
      expect(p.x).toBeGreaterThanOrEqual(X - outward)
      expect(p.x).toBeLessThanOrEqual(X + W + outward)
      expect(p.y).toBeGreaterThanOrEqual(Y - outward)
      expect(p.y).toBeLessThanOrEqual(Y + H + outward)
    }
  })

  it('平均而言是内缩的 —— 这是「玩家不会看到自己站在水里」的保证', () => {
    const pts = outline()
    // 上边那一段（前若干点）的 y 平均值应当大于矩形上沿
    const top = pts.slice(0, 10)
    const meanY = top.reduce((s, p) => s + p.y, 0) / top.length
    expect(meanY).toBeGreaterThan(Y)
  })

  it('每点都带**单位**外法线 —— insetOutline 靠它保证等距', () => {
    for (const p of outline()) {
      expect(Math.hypot(p.nx, p.ny)).toBeCloseTo(1, 9)
    }
  })

  it('上边的法线朝上、下边朝下 —— 内缩方向搞反会把水撑到岸外', () => {
    const pts = waterOutline(0, 0, 300, 40, makeRng(1), 0)
    // 取远离角点的中段，那里法线还是纯轴向
    const top = pts.filter((p) => Math.abs(p.y) < 1.5 && p.x > 60 && p.x < 240)
    const bottom = pts.filter((p) => Math.abs(p.y - 40) < 1.5 && p.x > 60 && p.x < 240)
    expect(top.length).toBeGreaterThan(0)
    expect(bottom.length).toBeGreaterThan(0)
    for (const p of top) expect(p.ny).toBeCloseTo(-1, 9)
    for (const p of bottom) expect(p.ny).toBeCloseTo(1, 9)
  })

  it('角点拿到斜法线 —— 单轴法线的角点内缩时会戳到外边界', () => {
    const pts = waterOutline(0, 0, 300, 40, makeRng(1), 0)
    // 右上角附近：既不是纯 (0,-1) 也不是纯 (1,0)
    const corner = pts.find((p) => Math.abs(p.nx) > 0.2 && Math.abs(p.ny) > 0.2)
    expect(corner).toBeDefined()
  })
})

describe('insetOutline', () => {
  it('沿法线等距内缩 —— 每一点都恰好移动 d，所以带子处处等宽', () => {
    const pts = outline()
    const inner = insetOutline(pts, 5, W, H)
    for (let i = 0; i < pts.length; i++) {
      expect(Math.hypot(inner[i].x - pts[i].x, inner[i].y - pts[i].y)).toBeCloseTo(5, 9)
    }
  })

  it('**不是**按中心缩放 —— 直接和按中心缩放的参照实现比', () => {
    // 300×140 的水面（取够高的一块，短边上才有远离角点的纯水平法线采样点）。
    // 等距内缩：长边中点与短边中点都移动 d。
    // 按中心缩放 k：长边中点移动 (1-k)·150、短边中点移动 (1-k)·70，差一倍多。
    // 长条水道（300×40）上这个差是 7.5 倍，就是「三块叠着的蓝方块」的来源
    const W2 = 300
    const H2 = 140
    const pts = waterOutline(0, 0, W2, H2, makeRng(1), 0)
    const d = 5
    const inner = insetOutline(pts, d, W2, H2)
    const scaled = pts.map((p) => ({
      x: W2 / 2 + (p.x - W2 / 2) * (1 - (d * 2) / H2),
      y: H2 / 2 + (p.y - H2 / 2) * (1 - (d * 2) / H2),
    }))
    const moved = (a: typeof pts, b: { x: number; y: number }[], i: number) =>
      Math.hypot(b[i].x - a[i].x, b[i].y - a[i].y)
    // 长边中点（法线纯竖直）与短边中点（法线纯水平）各取一个
    const longMid = pts.findIndex((p) => Math.abs(p.ny + 1) < 1e-6 && p.x > 100 && p.x < 200)
    const shortMid = pts.findIndex((p) => Math.abs(p.nx - 1) < 1e-6)
    expect(longMid).toBeGreaterThanOrEqual(0)
    expect(shortMid).toBeGreaterThanOrEqual(0)
    // 等距内缩：两处移动量相同 → 带子处处等宽
    expect(moved(pts, inner, longMid)).toBeCloseTo(moved(pts, inner, shortMid), 6)
    // 按中心缩放：移动量取决于「离中心多远」而不是「离岸多远」，
    // 于是长边那侧的带子窄、短边那侧的带子宽。这就是它不能用的原因
    // 这里用的是 300×140（为了短边上有纯水平法线的采样点），差已经超过一个
    // 完整带宽；真正的溪水是 300×40，长宽比越大这个差越大
    const a = moved(pts, scaled, longMid)
    const b = moved(pts, scaled, shortMid)
    expect(Math.abs(a - b)).toBeGreaterThan(d)
  })

  it('负的 d 是外扩 —— 岸那两层靠它', () => {
    const pts = waterOutline(0, 0, 100, 40, makeRng(1), 0)
    const outer = insetOutline(pts, -6, 100, 40)
    const top = outer.find((p) => p.ny === -1)!
    expect(top.y).toBeLessThan(0)
  })

  it('内缩量被夹在短边一半以内 —— 缩过头轮廓会自交，填出来是蝴蝶结', () => {
    const pts = waterOutline(0, 0, 300, 40, makeRng(1), 0)
    const tooFar = insetOutline(pts, 999, 300, 40)
    // 只检查法线基本竖直的点：短边方向才可能自交
    for (const p of tooFar.filter((q) => Math.abs(q.ny) > 0.9)) {
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(40)
    }
    // 而且轮廓不再上下翻转：上边的点始终不低于下边的点
    const top = tooFar.filter((q) => q.ny < -0.9).map((q) => q.y)
    const bot = tooFar.filter((q) => q.ny > 0.9).map((q) => q.y)
    expect(Math.max(...top)).toBeLessThanOrEqual(Math.min(...bot) + 1e-9)
  })

  it('法线原样带下去 —— 分层之间要能继续内缩', () => {
    const pts = outline()
    const inner = insetOutline(pts, 4, W, H)
    for (let i = 0; i < pts.length; i++) {
      expect(inner[i].nx).toBe(pts[i].nx)
      expect(inner[i].ny).toBe(pts[i].ny)
    }
  })

  it('非有限的尺寸/内缩量不产出 NaN 坐标', () => {
    const pts = outline()
    for (const [d, w, h] of [[5, NaN, H], [5, W, NaN], [NaN, W, H], [Infinity, W, H]]) {
      const inner = insetOutline(pts, d, w as number, h as number)
      for (const p of inner) {
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true)
      }
    }
  })

  it('wobble = 0 时退化成规整矩形边界（只剩固定的 0.6 内缩）', () => {
    const pts = waterOutline(0, 0, 100, 40, makeRng(1), 0)
    const xs = new Set(pts.map((p) => Math.round(p.x)))
    const ys = new Set(pts.map((p) => Math.round(p.y)))
    // 四条边各自落在同一条线上
    expect(ys.has(0)).toBe(true)
    expect(ys.has(40)).toBe(true)
    expect(xs.has(0)).toBe(true)
    expect(xs.has(100)).toBe(true)
  })

  it('四条边都走过 —— 少走一条会留下一条笔直的边', () => {
    const pts = waterOutline(0, 0, 100, 40, makeRng(1), 0)
    // 上边 y≈0、下边 y≈40、左边 x≈0、右边 x≈100 各至少两点
    const near = (v: number, t: number) => Math.abs(v - t) < 1.5
    expect(pts.filter((p) => near(p.y, 0)).length).toBeGreaterThan(1)
    expect(pts.filter((p) => near(p.y, 40)).length).toBeGreaterThan(1)
    expect(pts.filter((p) => near(p.x, 0)).length).toBeGreaterThan(1)
    expect(pts.filter((p) => near(p.x, 100)).length).toBeGreaterThan(1)
  })

  it('同一 seed 给同一条轮廓', () => {
    expect(outline(999)).toEqual(outline(999))
  })

  it('极小的水洼也不崩 —— step 有下界，不会除零或产出空表', () => {
    const pts = waterOutline(0, 0, 4, 3, makeRng(1))
    expect(pts.length).toBeGreaterThanOrEqual(4)
    for (const p of pts) {
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
    }
  })

  it('非有限或非正尺寸退化为空数组，不产出 NaN/Infinity 坐标', () => {
    for (const [w, h] of [[0, 40], [40, 0], [NaN, 40], [40, NaN], [Infinity, 40], [-5, 40]] as const) {
      expect(waterOutline(0, 0, w as number, h as number, makeRng(1))).toEqual([])
    }
  })

  it('非有限的原点 x/y 退化为空数组，不产出 NaN 点', () => {
    expect(waterOutline(NaN, 0, 300, 40, makeRng(1)), 'x=NaN 应返回空轮廓').toEqual([])
    expect(waterOutline(0, Infinity, 300, 40, makeRng(1)), 'y=Infinity 应返回空轮廓').toEqual([])
    expect(waterOutline(-Infinity, 0, 300, 40, makeRng(1)), 'x=-Infinity 应返回空轮廓').toEqual([])
  })
})
