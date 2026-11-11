import { describe, it, expect } from 'vitest'
import { windAt, wrapAround } from '../client/render/ambient'

describe('windAt', () => {
  it('方向恒定 —— 一场风不该忽然改吹向', () => {
    const a = windAt(0)
    const b = windAt(123.4)
    expect(Math.atan2(a.y, a.x)).toBeCloseTo(Math.atan2(b.y, b.x), 9)
  })

  it('往右下吹，横向为主 —— 和光向（左上）相对，画面不至于两个方向叠在一起', () => {
    const w = windAt(0)
    expect(w.x).toBeGreaterThan(0)
    expect(w.y).toBeGreaterThan(0)
    expect(w.x).toBeGreaterThan(w.y)
  })

  it('阵风强度在 0.5..1.5 之间 —— 出界会让摆幅忽然翻倍或反向', () => {
    for (let t = 0; t < 200; t += 0.13) {
      const g = windAt(t).gust
      expect(g).toBeGreaterThan(0.5)
      expect(g).toBeLessThan(1.5)
    }
  })

  it('阵风不是单个正弦 —— 单周期的摆动是可数的节拍，一眼看出是程序生成的', () => {
    // 若只有一个周期 P，则 windAt(t) === windAt(t + P)。两个不互质周期叠加时
    // 任一单周期上都不成立
    for (const p of [7.3, 17.1]) {
      let same = 0
      for (let t = 0; t < 40; t += 1.1) {
        if (Math.abs(windAt(t).gust - windAt(t + p).gust) < 1e-6) same++
      }
      expect(same).toBeLessThan(3)
    }
  })

  it('是连续的 —— 跳变会让所有随风摆动的东西一起抽一下', () => {
    let maxJump = 0
    let prev = windAt(0).gust
    for (let t = 0.02; t < 60; t += 0.02) {
      const cur = windAt(t).gust
      maxJump = Math.max(maxJump, Math.abs(cur - prev))
      prev = cur
    }
    expect(maxJump).toBeLessThan(0.01)
  })

  it('非有限时刻退化成 0 —— NaN 不该漏成 NaN 的风', () => {
    expect(windAt(NaN)).toEqual(windAt(0))
    expect(windAt(Infinity)).toEqual(windAt(0))
    expect(windAt(-Infinity)).toEqual(windAt(0))
  })
})

describe('wrapAround', () => {
  it('已经在区间内的值不动', () => {
    expect(wrapAround(105, 100, 200)).toBe(105)
    expect(wrapAround(100, 100, 200)).toBe(100)
  })

  it('飘出一侧就从另一侧回来', () => {
    // 中心 0、跨度 200 → 区间 [-100, 100]
    expect(wrapAround(140, 0, 200)).toBeCloseTo(-60, 9)
    expect(wrapAround(-140, 0, 200)).toBeCloseTo(60, 9)
  })

  it('结果永远落在 [c - span/2, c + span/2] 内', () => {
    for (const v of [-9999, -321, -100, 0, 77, 100, 543, 12345]) {
      const out = wrapAround(v, 50, 200)
      expect(out).toBeGreaterThanOrEqual(50 - 100 - 1e-9)
      expect(out).toBeLessThanOrEqual(50 + 100 + 1e-9)
    }
  })

  it('是 O(1) 的 —— 离得再远也一步回绕，不循环', () => {
    // 直接验语义：偏离一百万也给出区间内的值，且与减去整数个 span 一致
    const out = wrapAround(1_000_000, 0, 200)
    expect(Math.abs(out)).toBeLessThanOrEqual(100 + 1e-9)
    expect((1_000_000 - out) % 200).toBeCloseTo(0, 6)
  })

  it('回绕量总是 span 的整数倍 —— 不是整数倍就会看到粒子横向抖一下', () => {
    for (const v of [-777, -13, 0, 13, 777]) {
      const out = wrapAround(v, 0, 240)
      expect((v - out) % 240).toBeCloseTo(0, 9)
    }
  })

  it('跨度为 0 时不产生 NaN —— 除零会让整层粒子消失', () => {
    expect(Number.isFinite(wrapAround(5, 0, 0))).toBe(true)
  })
})
