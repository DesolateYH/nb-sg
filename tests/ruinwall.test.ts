import { describe, it, expect } from 'vitest'
import { wallProfile } from '../client/render/ruinwall'

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const H = 80

describe('wallProfile', () => {
  it('分段铺满整个墙宽，首尾对齐、段间无缝', () => {
    const segs = wallProfile(200, H, makeRng(7))
    expect(segs[0].x0).toBe(0)
    expect(segs[segs.length - 1].x1).toBeCloseTo(200, 9)
    for (let i = 1; i < segs.length; i++) {
      expect(segs[i].x0).toBeCloseTo(segs[i - 1].x1, 9)
    }
  })

  it('至少两段 —— 一段画不出碎顶沿', () => {
    for (const w of [8, 20, 60, 400]) {
      expect(wallProfile(w, H, makeRng(3)).length).toBeGreaterThanOrEqual(2)
    }
  })

  it('段宽大致恒定 —— 长墙分更多段，不是每段变长', () => {
    const a = wallProfile(100, H, makeRng(3))
    const b = wallProfile(400, H, makeRng(3))
    expect(b.length).toBeGreaterThan(a.length * 3)
    const segW = (s: ReturnType<typeof wallProfile>) => s[0].x1 - s[0].x0
    expect(segW(b)).toBeCloseTo(segW(a), 0)
  })

  it('高度都在 (0.42h, h] 之间 —— 再矮墙就断成两截了，碰撞盒还在说不通', () => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const s of wallProfile(220, H, makeRng(seed))) {
        expect(s.h).toBeGreaterThan(H * 0.42)
        expect(s.h).toBeLessThanOrEqual(H)
      }
    }
  })

  it('分布偏向满高 —— 均匀分布出来的是城垛，不是塌了几处的墙', () => {
    const hs: number[] = []
    for (let seed = 1; seed <= 40; seed++) {
      for (const s of wallProfile(220, H, makeRng(seed))) hs.push(s.h / H)
    }
    const mean = hs.reduce((a, b) => a + b, 0) / hs.length
    // 均匀分布在 [0.42,1] 的均值是 0.71；偏向满高应当明显高于它
    expect(mean).toBeGreaterThan(0.78)
    // 但也不能全是满高，否则顶沿又平了
    expect(mean).toBeLessThan(0.95)
  })

  it('每堵墙至少有一个豁口 —— 一段都不缺的话它还是一堵完整的墙', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const segs = wallProfile(120, H, makeRng(seed))
      expect(segs.some((s) => s.gap), `seed ${seed}`).toBe(true)
    }
  })

  it('豁口是相对矮的那些段', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const segs = wallProfile(300, H, makeRng(seed))
      const gaps = segs.filter((s) => s.gap).map((s) => s.h)
      const solid = segs.filter((s) => !s.gap).map((s) => s.h)
      if (gaps.length && solid.length) {
        expect(Math.max(...gaps)).toBeLessThanOrEqual(Math.min(...solid))
      }
    }
  })

  it('顶沿不是一条直线 —— 这是「断墙」全部的信息量所在', () => {
    const segs = wallProfile(220, H, makeRng(9))
    const hs = new Set(segs.map((s) => Math.round(s.h)))
    expect(hs.size).toBeGreaterThan(3)
  })

  it('同一 seed 给同一堵墙', () => {
    expect(wallProfile(220, H, makeRng(42))).toEqual(wallProfile(220, H, makeRng(42)))
  })

  it('高度随 h 线性缩放', () => {
    const a = wallProfile(220, 80, makeRng(11))
    const b = wallProfile(220, 160, makeRng(11))
    for (let i = 0; i < a.length; i++) expect(b[i].h).toBeCloseTo(a[i].h * 2, 9)
  })

  it('非有限宽高不抛错，也不产出 NaN 几何', () => {
    for (const [w, h] of [[NaN, H], [Infinity, H], [220, NaN], [220, Infinity]]) {
      const segs = wallProfile(w, h, makeRng(3))
      expect(segs.length).toBeGreaterThanOrEqual(2)
      for (const s of segs) {
        expect(Number.isFinite(s.x0) && Number.isFinite(s.x1) && Number.isFinite(s.h)).toBe(true)
      }
    }
  })
})
