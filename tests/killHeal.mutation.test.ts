import { describe, expect, it } from 'vitest'
import { killHealAmount, killStreakRatio } from '../shared/killHeal'

// 变异硬化：钉住脏输入守卫（负血量、无限比例）、连杀小数先取整、
// 负连杀数按 0 处理，以及比例量化的取整方向（0.29×10000 在 double 里是 2899.99…）。
describe('killHeal 变异硬化', () => {
  it('负血量视为脏输入，回血为 0 而不是按缺失血量补', () => {
    expect(killHealAmount(-5, 100, 0.1)).toBe(0)
  })

  it('无限比例视为脏输入，回血为 0 而不是封顶到缺失血量', () => {
    expect(killHealAmount(50, 100, Infinity)).toBe(0)
    expect(killHealAmount(50, 100, -Infinity)).toBe(0)
  })

  it('比例量化按四舍五入：0.57×10000 在 double 里是 5699.99…，仍应回 570', () => {
    expect(killHealAmount(0, 1000, 0.57)).toBe(570)
  })

  it('连杀数小数先向下取整，1.5 杀按 1 杀计', () => {
    expect(killStreakRatio(1.5)).toBeCloseTo(0.07, 10)
  })

  it('负连杀数按 0 杀处理，回到基础比例', () => {
    expect(killStreakRatio(-3)).toBeCloseTo(0.05, 10)
  })
})
