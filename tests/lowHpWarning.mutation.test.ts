import { describe, expect, it } from 'vitest'
import { LOW_HP_RATIO, lowHpWarning } from '../client/ui/lowHpWarning'

// 变异硬化：按规格式精确钉住脉动透明度（周期 900ms、0.5 + 0.5·wave 的包络），
// 并覆盖阈值含等于、血量为 0、上限为 0 / 非有限、时间非有限等边界。
function goldenAlpha(hp: number, maxHp: number, t: number): number {
  const severity = (LOW_HP_RATIO - hp / maxHp) / LOW_HP_RATIO
  const wave = (Math.sin((2 * Math.PI * t) / 900) + 1) / 2
  return severity * (0.5 + 0.5 * wave)
}

describe('lowHpWarning 变异硬化', () => {
  it('血量恰为 30% 阈值时仍告警（阈值含等于）', () => {
    expect(lowHpWarning(30, 100, 0).active).toBe(true)
  })

  it('血量为 0 时仍告警，比率下界不被抬到 1', () => {
    expect(lowHpWarning(0, 100, 0).active).toBe(true)
  })

  it('上限为 0 或非有限时不告警，且不产出 NaN', () => {
    expect(lowHpWarning(0, 0, 0)).toEqual({ active: false, alpha: 0 })
    expect(lowHpWarning(10, Infinity, 0)).toEqual({ active: false, alpha: 0 })
  })

  it('时间非有限时透明度为 0，不被 NaN 污染', () => {
    expect(lowHpWarning(10, 100, Infinity).alpha).toBe(0)
  })

  it('透明度按 severity × (0.5 + 0.5·wave) 的规格式计算，周期为 900ms', () => {
    const cases: Array<[number, number, number]> = [
      [0, 100, 0],
      [10, 100, 100],
      [20, 100, 300],
      [29, 100, 450],
      [5, 100, 700],
    ]
    for (const [hp, maxHp, t] of cases) {
      expect(lowHpWarning(hp, maxHp, t).alpha).toBeCloseTo(goldenAlpha(hp, maxHp, t), 9)
    }
  })
})
