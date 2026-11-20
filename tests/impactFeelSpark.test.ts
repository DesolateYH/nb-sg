import { describe, it, expect } from 'vitest'
import { sparkScatter } from '../client/render/impactFeel'
import { Y_SCALE } from '../client/render/project'

/**
 * 火星散射。原来角度/半径/纵向压扁全内联在 Effects.sparks() 里，
 * 只能在截图里看「差不多是个扇形」。抽成纯数据后可以直接钉死：
 * 点数、扇形朝向、半径区间、椭圆压扁系数，以及坏参数不会画出 NaN/死循环。
 */
describe('sparkScatter', () => {
  it('点数等于 count，且结果确定（不掷 Math.random）', () => {
    expect(sparkScatter(6, 20)).toHaveLength(6)
    expect(sparkScatter(6, 20)).toEqual(sparkScatter(6, 20))
  })

  it('角度按 spread 均分、以 dir 为中心；半径落在 [0.55d, d]', () => {
    const pts = sparkScatter(8, 20, { dir: 0, spread: Math.PI })
    // dir=0、spread=π 时所有角度落在 (-π/2, π/2)，dx 必为正
    expect(pts.every((p) => p.dx > 0)).toBe(true)
    for (const p of pts) {
      const worldR = Math.hypot(p.dx, p.dy / Y_SCALE)
      expect(worldR).toBeGreaterThanOrEqual(20 * 0.55 - 1e-9)
      expect(worldR).toBeLessThanOrEqual(20 + 1e-9)
    }
  })

  it('纵向相对世界圆被 Y_SCALE 压扁', () => {
    // count=2 时两个点角度对称，abs(dy) 恰好是 r*|sin(a)|*Y_SCALE
    const pts = sparkScatter(2, 10, { dir: Math.PI / 2, spread: 0 })
    expect(pts).toHaveLength(2)
    expect(Math.abs(pts[0].dy)).toBeLessThanOrEqual(10 * Y_SCALE + 1e-9)
    // i=0 时半径系数是 0.55（见公式），角度 π/2 → dy = 0.55*10*Y_SCALE
    expect(pts[0].dy).toBeCloseTo(10 * 0.55 * Y_SCALE, 6)
  })

  it('有限小数 count 逐值等于旧循环（角度除数用原始 count，不是向上取整）', () => {
    const pts = sparkScatter(2.5, 10, { dir: 0, spread: Math.PI * 2 })
    expect(pts).toHaveLength(3)
    const old = Array.from({ length: 3 }, (_, i) => {
      const a = 0 + Math.PI * 2 * ((i + 0.5) / 2.5 - 0.5)
      const r = 10 * (0.55 + 0.45 * ((i * 7) % 5) / 4)
      return { dx: Math.cos(a) * r, dy: Math.sin(a) * r * Y_SCALE }
    })
    expect(pts).toEqual(old)
  })

  it('负有限 dist 仍照旧公式画出反向火花，不当成坏参数', () => {
    expect(sparkScatter(3, -10)).toHaveLength(3)
    expect(sparkScatter(3, -10)[0].dx).toBeCloseTo(-sparkScatter(3, 10)[0].dx, 9)
  })

  it('坏参数不产出 NaN / 不进死循环', () => {
    expect(sparkScatter(0, 20)).toEqual([])
    expect(sparkScatter(-3, 20)).toEqual([])
    expect(sparkScatter(Number.NaN, 20)).toEqual([])
    expect(sparkScatter(Number.POSITIVE_INFINITY, 20)).toEqual([])
    expect(sparkScatter(6, Number.NaN)).toEqual([])
    expect(sparkScatter(6, 20, { spread: Number.NaN })).toEqual([])
  })
})
