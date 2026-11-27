import { describe, it, expect } from 'vitest'
import { eliteEmbers } from '../client/render/eliteAura'

describe('eliteEmbers', () => {
  it('同一时刻同一 seed 逐点相同 —— 不能每帧抖', () => {
    expect(eliteEmbers(1234, 3)).toEqual(eliteEmbers(1234, 3))
  })

  it('不同的怪错开相位 —— 一屏精英不该像在合唱', () => {
    expect(eliteEmbers(1000, 0)).not.toEqual(eliteEmbers(1000, 5))
  })

  it('时间往前走，火星也在动', () => {
    expect(eliteEmbers(0, 1)).not.toEqual(eliteEmbers(500, 1))
  })

  it('火星一律往上飘，不往下掉', () => {
    for (let t = 0; t < 4000; t += 37) {
      for (const e of eliteEmbers(t, 2)) expect(e.dy, `t=${t}`).toBeLessThan(0)
    }
  })

  it('全部落在角色附近的一小片里，透明度在 0..1', () => {
    for (let t = 0; t < 4000; t += 53) {
      for (const e of eliteEmbers(t, 1)) {
        expect(Math.abs(e.dx)).toBeLessThanOrEqual(16)
        expect(e.dy).toBeGreaterThanOrEqual(-60)
        expect(e.r).toBeGreaterThan(0)
        expect(e.alpha).toBeGreaterThanOrEqual(0)
        expect(e.alpha).toBeLessThanOrEqual(1)
      }
    }
  })

  it('越往上越淡 —— 火星是烧完的，不是飞走的', () => {
    // 同一个 seed 下取一整个周期，最高的那一点必须比最低的那一点淡
    const es = Array.from({ length: 60 }, (_, i) => eliteEmbers(i * 25, 4)[0])
    const highest = es.reduce((a, b) => (b.dy < a.dy ? b : a))
    const lowest = es.reduce((a, b) => (b.dy > a.dy ? b : a))
    expect(highest.alpha).toBeLessThan(lowest.alpha)
  })

  it('坏时钟不产出 NaN 火星：时钟非有限时当作相位 0 处理', () => {
    const es = eliteEmbers(NaN, 3)
    for (const [i, e] of es.entries()) {
      expect(Number.isFinite(e.dy), `ember ${i} dy 必须有限`).toBe(true)
      expect(Number.isFinite(e.alpha), `ember ${i} alpha 必须有限`).toBe(true)
      expect(Number.isFinite(e.dx) && Number.isFinite(e.r), `ember ${i} dx/r 必须有限`).toBe(true)
    }
  })
})
