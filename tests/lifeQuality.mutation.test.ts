import { describe, it, expect } from 'vitest'
import { hash01 } from '../shared/lifeByproduct'
import { qualityOf } from '../shared/lifeQuality'

// 变异硬化：钉住种子基础分的向下取整、优良/精良门槛（含恰好等于门槛的情况）、
// 专精每级加分的方向，以及专精传 NaN 时按 1 级算。
// 基础分由种子现算，所以先搜出基础分恰为 749 / 750 / 979 / 980 的种子再断言。
function seedWithBase(target: number): number {
  for (let s = 0; s < 200000; s++) {
    if (Math.floor(hash01(s) * 1000) === target) return s
  }
  throw new Error(`找不到基础分为 ${target} 的种子`)
}

describe('lifeQuality 变异硬化', () => {
  it('基础分向下取整：749.x 仍是 749，普通品质（不能被 ceil 抬到 750）', () => {
    expect(qualityOf(seedWithBase(749), 1, 0)).toBe('普通')
  })

  it('优良门槛 750 恰好够，精良门槛 980 恰好够；979 只到优良', () => {
    expect(qualityOf(seedWithBase(750), 1, 0)).toBe('优良')
    expect(qualityOf(seedWithBase(979), 1, 0)).toBe('优良')
    expect(qualityOf(seedWithBase(980), 1, 0)).toBe('精良')
  })

  it('专精每级加 8 分，且 1 级不加分：749 基础在 2 级时 757，为优良', () => {
    expect(qualityOf(seedWithBase(749), 2, 0)).toBe('优良')
  })

  it('专精传 NaN 按 1 级算，不把品质打成普通', () => {
    const s = seedWithBase(980)
    expect(qualityOf(s, Number.NaN, 0)).toBe(qualityOf(s, 1, 0))
    expect(qualityOf(s, Number.NaN, 0)).toBe('精良')
  })
})
