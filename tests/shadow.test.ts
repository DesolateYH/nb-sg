import { describe, it, expect } from 'vitest'
import { compositeAlpha, shadowRings, softShadowRect, softShadowWorldRect, softShadowRectRings, shadowRectProblems, auditSoftShadows } from '../client/render/shadow'
import { screenY, Y_SCALE } from '../client/render/project'

describe('shadowRings', () => {
  it('层数就是返回的条数', () => {
    expect(shadowRings(20, 12, 0.3, 5)).toHaveLength(5)
  })

  it('叠完之后中心浓度正好是目标值 —— 这是这套反解存在的理由', () => {
    for (const layers of [1, 2, 3, 4, 6, 8]) {
      for (const target of [0.1, 0.25, 0.32, 0.5, 0.8]) {
        const rings = shadowRings(20, 12, target, layers)
        expect(compositeAlpha(rings[0].alpha, layers)).toBeCloseTo(target, 10)
      }
    }
  })

  it('不能天真地取 T/n —— 那样越多层差得越远，这里断言差距真的存在', () => {
    const layers = 5
    const target = 0.5
    const naive = target / layers
    const correct = shadowRings(10, 6, target, layers)[0].alpha
    expect(correct).toBeGreaterThan(naive)
    expect(compositeAlpha(naive, layers)).toBeLessThan(target - 0.05)
  })

  it('最外层用满半径，往里逐层收小', () => {
    const rings = shadowRings(20, 12, 0.3, 4)
    expect(rings[0].rx).toBe(20)
    expect(rings[0].ry).toBe(12)
    for (let i = 1; i < rings.length; i++) {
      expect(rings[i].rx).toBeLessThan(rings[i - 1].rx)
      expect(rings[i].ry).toBeLessThan(rings[i - 1].ry)
    }
  })

  it('横纵比全程不变 —— 变了阴影就不再贴合被压过 Y_SCALE 的地面', () => {
    const rings = shadowRings(20, 12, 0.3, 5)
    for (const r of rings) expect(r.rx / r.ry).toBeCloseTo(20 / 12, 10)
  })

  it('每层同一个 alpha —— 梯度靠叠加自己长出来，不手调每层', () => {
    const rings = shadowRings(20, 12, 0.4, 6)
    for (const r of rings) expect(r.alpha).toBeCloseTo(rings[0].alpha, 12)
  })

  it('单层退化成等浓度椭圆 —— 极小的物件不该叠五层', () => {
    const rings = shadowRings(8, 5, 0.26, 1)
    expect(rings).toEqual([{ rx: 8, ry: 5, alpha: 0.26 }])
  })

  it('alpha 被夹在 0..1，层数至少 1', () => {
    expect(shadowRings(8, 5, 3, 4)[0].alpha).toBeLessThanOrEqual(1)
    expect(shadowRings(8, 5, -1, 4)[0].alpha).toBe(0)
    expect(shadowRings(8, 5, 0.3, 0)).toHaveLength(1)
  })

  it('层数 NaN 退回默认 6 层 —— 否则 length:NaN 给空数组，阴影静默消失', () => {
    expect(shadowRings(20, 12, 0.3, NaN)).toHaveLength(6)
  })

  it('层数 Infinity 退回默认 6 层 —— 否则 Array.from 抛 RangeError', () => {
    expect(shadowRings(20, 12, 0.3, Infinity)).toHaveLength(6)
  })

  it('层数过大时夹到有限上限，不分配天文数字的环', () => {
    const rings = shadowRings(20, 12, 0.3, Number.MAX_SAFE_INTEGER)
    expect(rings.length).toBeGreaterThan(0)
    expect(rings.length).toBeLessThanOrEqual(32)
    expect(rings.every((r) => Number.isFinite(r.alpha) && Number.isFinite(r.rx))).toBe(true)
  })

  it('半径永远是正的 —— 负半径 fillEllipse 会画不出来', () => {
    for (const r of shadowRings(3, 2, 0.3, 8)) {
      expect(r.rx).toBeGreaterThan(0)
      expect(r.ry).toBeGreaterThan(0)
    }
  })

  it('非有限层数/浓度不抛错也不产出 NaN', () => {
    for (const layers of [NaN, Infinity, -Infinity]) {
      const rings = shadowRings(20, 12, 0.3, layers)
      expect(rings.length).toBeGreaterThanOrEqual(1)
      for (const r of rings) {
        expect(Number.isFinite(r.rx) && Number.isFinite(r.ry) && Number.isFinite(r.alpha)).toBe(true)
      }
    }
    for (const alpha of [NaN, Infinity, -Infinity]) {
      const rings = shadowRings(20, 12, alpha, 4)
      for (const r of rings) expect(Number.isFinite(r.alpha)).toBe(true)
    }
  })
})

describe('compositeAlpha', () => {
  it('单层就是原值', () => {
    expect(compositeAlpha(0.3, 1)).toBeCloseTo(0.3, 12)
  })

  it('层数越多越浓，但永远不到 1', () => {
    let prev = 0
    for (const n of [1, 2, 4, 8, 16]) {
      const v = compositeAlpha(0.2, n)
      expect(v).toBeGreaterThan(prev)
      expect(v).toBeLessThan(1)
      prev = v
    }
  })

  it('每层 alpha 为 0 时叠不出任何东西', () => {
    expect(compositeAlpha(0, 7)).toBe(0)
  })
})

describe('softShadowRect 层数夹取', () => {
  function fakeGraphics() {
    const rects: Array<{ x: number; y: number; w: number; h: number }> = []
    const styles: Array<{ color: number; alpha: number }> = []
    const g = {
      fillStyle(color: number, alpha: number) { styles.push({ color, alpha }) },
      fillRect(x: number, y: number, w: number, h: number) { rects.push({ x, y, w, h }) },
    } as unknown as Parameters<typeof softShadowRect>[0]
    return { g, rects, styles }
  }

  it('层数 NaN 退回默认 6 层 —— 否则循环一次都不跑，矩形阴影静默消失', () => {
    const { g, rects } = fakeGraphics()
    softShadowRect(g, 0, 0, 40, 20, 0.3, NaN)
    expect(rects).toHaveLength(6)
  })

  it('层数 Infinity 退回默认 6 层 —— 否则 for 循环永不结束', () => {
    const { g, rects } = fakeGraphics()
    softShadowRect(g, 0, 0, 40, 20, 0.3, Infinity)
    expect(rects).toHaveLength(6)
  })

  it('层数天文数字夹到 32 层，不分配天文数字的矩形', () => {
    const { g, rects } = fakeGraphics()
    softShadowRect(g, 0, 0, 40, 20, 0.3, Number.MAX_SAFE_INTEGER)
    expect(rects).toHaveLength(32)
    expect(rects.every((r) => r.w > 0 && r.h > 0 && Number.isFinite(r.x))).toBe(true)
  })

  it('正常层数逐层内缩且保持正数尺寸', () => {
    const { g, rects } = fakeGraphics()
    softShadowRect(g, 10, 10, 40, 20, 0.3, 5)
    expect(rects).toHaveLength(5)
    expect(rects[0]).toEqual({ x: 10, y: 10, w: 40, h: 20 })
    for (let i = 1; i < rects.length; i++) {
      expect(rects[i].x).toBeGreaterThan(rects[i - 1].x)
      expect(rects[i].w).toBeLessThan(rects[i - 1].w)
      expect(rects[i].h).toBeGreaterThan(0)
    }
  })

  it('浓度非有限时退回 0，不再把 NaN 喂给 fillStyle', () => {
    const { g, styles, rects } = fakeGraphics()
    softShadowRect(g, 0, 0, 40, 20, NaN, 4)
    expect(rects).toHaveLength(4)
    expect(styles.every((s) => Number.isFinite(s.alpha))).toBe(true)
    expect(styles.every((s) => s.alpha === 0)).toBe(true)
  })

  it('浓度超过 0..1 被夹住，多层叠加不会读出非法 alpha', () => {
    const { g, styles } = fakeGraphics()
    softShadowRect(g, 0, 0, 40, 20, 3, 4)
    expect(styles.every((s) => s.alpha >= 0 && s.alpha <= 1)).toBe(true)
    const neg = fakeGraphics()
    softShadowRect(neg.g, 0, 0, 40, 20, -1, 4)
    expect(neg.styles.every((s) => s.alpha === 0)).toBe(true)
  })

  it('宽高 NaN/负数退回最小正矩形，不画 NaN 坐标或负尺寸', () => {
    for (const w of [NaN, -40, Infinity]) {
      const { g, rects } = fakeGraphics()
      softShadowRect(g, 0, 0, w, 20, 0.3, 4)
      expect(rects).toHaveLength(4)
      expect(rects.every((r) => Number.isFinite(r.x) && Number.isFinite(r.y))).toBe(true)
      expect(rects.every((r) => r.w >= 1 && r.h >= 1 && Number.isFinite(r.w))).toBe(true)
    }
  })

  it('坐标 NaN 退回 0，阴影不会落到 NaN 上静默消失', () => {
    const { g, rects } = fakeGraphics()
    softShadowRect(g, NaN, NaN, 40, 20, 0.3, 4)
    expect(rects.every((r) => Number.isFinite(r.x) && Number.isFinite(r.y))).toBe(true)
  })

  it('集成：世界矩形阴影经 project 投影，与手算的屏幕矩形逐字一致', () => {
    const { g, rects } = fakeGraphics()
    softShadowWorldRect(g, 100, 200, 40, 20, 0.3, 4)
    expect(rects[0]).toEqual({ x: 100, y: screenY(200), w: 40, h: 20 * Y_SCALE })
    const manual = fakeGraphics()
    softShadowRect(manual.g, 100, screenY(200), 40, 20 * Y_SCALE, 0.3, 4)
    expect(manual.rects).toEqual(rects)
  })

  it('集成：坏世界坐标/尺寸经两级守门后不产 NaN 坐标或负尺寸', () => {
    for (const args of [[NaN, 200, 40, 20], [100, NaN, 40, 20], [100, 200, NaN, 20], [100, 200, 40, -20]] as const) {
      const { g, rects } = fakeGraphics()
      softShadowWorldRect(g, args[0], args[1], args[2], args[3], 0.3, 4)
      expect(rects).toHaveLength(4)
      expect(rects.every((r) => Number.isFinite(r.x) && Number.isFinite(r.y)
        && r.w >= 1 && r.h >= 1 && Number.isFinite(r.w) && Number.isFinite(r.h))).toBe(true)
    }
  })

  it('派生：矩形阴影层次表给出每层的矩形与 alpha，层数就是条数', () => {
    const rings = softShadowRectRings(10, 10, 40, 20, 0.3, 5)
    expect(rings).toHaveLength(5)
    expect(rings[0]).toEqual({ x: 10, y: 10, w: 40, h: 20, alpha: rings[0].alpha })
    expect(softShadowRectRings(10, 10, 40, 20, 0.3, NaN)).toHaveLength(6)
    expect(softShadowRectRings(10, 10, 40, 20, 0.3)).toEqual(
      softShadowRectRings(10, 10, 40, 20, 0.3),
    )
  })

  it('派生：逐层按短边等量内缩，宽高单调收小且始终为正', () => {
    const rings = softShadowRectRings(10, 10, 40, 20, 0.3, 6)
    for (let i = 1; i < rings.length; i++) {
      expect(rings[i].x).toBeGreaterThan(rings[i - 1].x)
      expect(rings[i].y).toBeGreaterThan(rings[i - 1].y)
      expect(rings[i].w).toBeLessThan(rings[i - 1].w)
      expect(rings[i].h).toBeLessThan(rings[i - 1].h)
      expect(rings[i].w).toBeGreaterThan(0)
      expect(rings[i].h).toBeGreaterThan(0)
    }
    // 长条墙不能把短边缩没：短边 20 的最内层仍是一个有面积的矩形
    expect(rings[rings.length - 1].h).toBeGreaterThan(0)
  })

  it('派生：每层 alpha 反解自目标浓度，叠加后正好等于目标值', () => {
    for (const target of [0.1, 0.3, 0.5, 0.8]) {
      const rings = softShadowRectRings(0, 0, 40, 20, target, 4)
      expect(compositeAlpha(rings[0].alpha, 4)).toBeCloseTo(target, 10)
      for (const r of rings) expect(r.alpha).toBeCloseTo(rings[0].alpha, 12)
    }
  })

  it('派生：softShadowRect 的绘制结果就是层次表逐层画出的结果', () => {
    const rings = softShadowRectRings(10, 10, 40, 20, 0.36, 6)
    const { g, rects, styles } = fakeGraphics()
    softShadowRect(g, 10, 10, 40, 20, 0.36, 6)
    expect(rects).toEqual(rings.map(({ x, y, w, h }) => ({ x, y, w, h })))
    expect(styles).toEqual(rings.map(({ alpha }) => ({ color: 0x000000, alpha })))
  })

  it('审计：层次表检查器抓出 NaN 坐标/负尺寸/非法浓度，干净表零问题', () => {
    const clean = softShadowRectRings(10, 10, 40, 20, 0.3, 4)
    expect(shadowRectProblems(clean, { alpha: 0.3, layers: 4 })).toEqual([])
    const bad = [
      { x: NaN, y: 0, w: 10, h: 10, alpha: 0.3 },
      { x: 0, y: 0, w: -1, h: 10, alpha: 0.3 },
      { x: 0, y: 0, w: 10, h: 10, alpha: NaN },
      { x: 0, y: 0, w: 10, h: 10, alpha: 2 },
    ]
    const problems = shadowRectProblems(bad, { alpha: 0.3, layers: 4 })
    expect(problems.some((p) => p.includes('NaN'))).toBe(true)
    expect(problems.some((p) => p.includes('尺寸'))).toBe(true)
    expect(problems.some((p) => p.includes('alpha'))).toBe(true)
  })

  it('审计：全域输入扫描零失败，报告确定可复现', () => {
    const report = auditSoftShadows()
    expect(report.cases).toBeGreaterThan(100)
    expect(report.failures).toEqual([])
    expect(report).toEqual(auditSoftShadows())
  })

  it('审计：大有限坐标/尺寸相加不溢出成 Infinity，检查器与全域扫描都不漏', () => {
    const rings = softShadowRectRings(Number.MAX_VALUE, 0, 1e308, 1e308, 0.3, 2)
    expect(rings.every((r) => Number.isFinite(r.x) && Number.isFinite(r.y)
      && Number.isFinite(r.w) && Number.isFinite(r.h))).toBe(true)
    expect(shadowRectProblems(rings, { alpha: 0.3, layers: 2 })).toEqual([])
  })
})
