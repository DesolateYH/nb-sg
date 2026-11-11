import { describe, it, expect } from 'vitest'
import { dashSegments, markerProgress } from '../client/render/cursor'

const TAU = Math.PI * 2

describe('dashSegments', () => {
  it('段数就是要的段数', () => {
    for (const n of [1, 3, 8, 16]) expect(dashSegments(n, 0.4)).toHaveLength(n)
  })

  it('每段等长 —— 首尾那段和别的不等长时，转起来才会看到一处在抽动', () => {
    const segs = dashSegments(10, 0.45, 1.23)
    const lens = segs.map(([a, b]) => b - a)
    for (const l of lens) expect(l).toBeCloseTo(lens[0], 12)
  })

  it('段的间距均分整圈 —— 相邻段起点间距恒为 2π/n', () => {
    const n = 7
    const segs = dashSegments(n, 0.5)
    for (let i = 1; i < n; i++) {
      expect(segs[i][0] - segs[i - 1][0]).toBeCloseTo(TAU / n, 12)
    }
  })

  it('gap 就是空隙占比 —— 实线总长 = 周长 × (1 - gap)', () => {
    for (const gap of [0, 0.25, 0.5, 0.8]) {
      const total = dashSegments(12, gap).reduce((s, [a, b]) => s + (b - a), 0)
      expect(total).toBeCloseTo(TAU * (1 - gap), 10)
    }
  })

  it('gap = 0 时是一整圈实线', () => {
    const total = dashSegments(9, 0).reduce((s, [a, b]) => s + (b - a), 0)
    expect(total).toBeCloseTo(TAU, 10)
  })

  it('gap 被夹在 0..0.95 —— 给 1 会让整圈消失，给负数会让段互相重叠', () => {
    expect(dashSegments(8, 1)[0][1] - dashSegments(8, 1)[0][0]).toBeGreaterThan(0)
    const neg = dashSegments(8, -1)
    expect(neg[0][1] - neg[0][0]).toBeCloseTo(TAU / 8, 10)
  })

  it('phase 整体平移，不改变段长', () => {
    const a = dashSegments(10, 0.4, 0)
    const b = dashSegments(10, 0.4, 0.77)
    for (let i = 0; i < a.length; i++) {
      expect(b[i][0] - a[i][0]).toBeCloseTo(0.77, 12)
      expect(b[i][1] - b[i][0]).toBeCloseTo(a[i][1] - a[i][0], 12)
    }
  })

  it('段之间不重叠 —— 重叠处线宽会翻倍，看着像一段毛刺', () => {
    const segs = dashSegments(12, 0.35)
    for (let i = 1; i < segs.length; i++) {
      expect(segs[i][0]).toBeGreaterThanOrEqual(segs[i - 1][1])
    }
  })

  it('段数至少 1，且非整数被取整', () => {
    expect(dashSegments(0, 0.4)).toHaveLength(1)
    expect(dashSegments(-5, 0.4)).toHaveLength(1)
    expect(dashSegments(7.6, 0.4)).toHaveLength(8)
  })

  it('非有限段数按至少 1 段处理 —— Infinity 会让 Array.from 抛 RangeError', () => {
    expect(() => dashSegments(Infinity, 0.4)).not.toThrow()
    expect(dashSegments(Infinity, 0.4)).toHaveLength(1)
    expect(dashSegments(NaN, 0.4)).toHaveLength(1)
  })

  it('NaN gap 与 NaN phase 不产生 NaN 角度 —— 那是喂给 Graphics 的静默垃圾', () => {
    for (const s of dashSegments(4, NaN, NaN)) {
      expect(Number.isFinite(s[0])).toBe(true)
      expect(Number.isFinite(s[1])).toBe(true)
    }
  })
})

describe('markerProgress', () => {
  it('刚点下是 0，到期是 1', () => {
    expect(markerProgress(0, 400)).toBe(0)
    expect(markerProgress(400, 400)).toBe(1)
  })

  it('线性', () => {
    expect(markerProgress(100, 400)).toBeCloseTo(0.25, 12)
    expect(markerProgress(300, 400)).toBeCloseTo(0.75, 12)
  })

  it('夹在 0..1 —— 超期或负数（时钟回拨）都不该让圈翻出去', () => {
    expect(markerProgress(9999, 400)).toBe(1)
    expect(markerProgress(-50, 400)).toBe(0)
  })

  it('寿命为 0 时直接算到期，不产生除零', () => {
    expect(markerProgress(0, 0)).toBe(1)
    expect(markerProgress(10, -1)).toBe(1)
  })

  it('elapsed 非有限时算到期 —— NaN 会让进度变成 NaN，标记永远不收拢', () => {
    expect(markerProgress(NaN, 400)).toBe(1)
    expect(markerProgress(Infinity, 400)).toBe(1)
  })
})
