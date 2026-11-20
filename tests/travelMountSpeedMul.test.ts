import { describe, it, expect } from 'vitest'
import { mountSpeedMul } from '../shared/travel'
import { moveMulOf } from '../shared/status'
import type { StatusInstance } from '../shared/status'

describe('骑乘移速乘数 mountSpeedMul', () => {
  it('恒 > 1 且 <= 2（骑乘比徒步快，但不快得离谱）', () => {
    const m = mountSpeedMul()
    expect(m).toBeGreaterThan(1)
    expect(m).toBeLessThanOrEqual(2)
  })

  it('能被既有 moveMulOf 读懂：作为 moveMul 状态实例注入后移速乘数等于它', () => {
    const m = mountSpeedMul()
    const inst: StatusInstance = { id: 'jiying', remain: 10, mag: m, acc: 0, stacks: 1 }
    expect(moveMulOf([inst])).toBeCloseTo(m, 6)
  })

  it('确定性：多次调用恒等', () => {
    expect(mountSpeedMul()).toBe(mountSpeedMul())
  })

  it('与减速叠加仍按既有规则：疾影(+)×缚足(−) 相乘', () => {
    const m = mountSpeedMul()
    const haste: StatusInstance = { id: 'jiying', remain: 10, mag: m, acc: 0, stacks: 1 }
    const slow: StatusInstance = { id: 'fuzu', remain: 10, mag: 0.5, acc: 0, stacks: 1 }
    expect(moveMulOf([haste, slow])).toBeCloseTo(m * 0.5, 6)
  })
})
