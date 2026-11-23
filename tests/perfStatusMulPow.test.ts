import { describe, it, expect, vi, afterEach } from 'vitest'
import { statusMulOf, type StatusInstance } from '../shared/status'

afterEach(() => vi.restoreAllMocks())

const s = (id: string, mag: number, stacks: number): StatusInstance =>
  ({ id, mag, remain: 5, stacks, acc: 0 } as unknown as StatusInstance)

describe('statusMulOf 跳过恒等 pow', () => {
  it('单层状态不再调 Math.pow（指数恒为 1）', () => {
    const spy = vi.spyOn(Math, 'pow')
    expect(statusMulOf([s('xiandun', 0.9, 1)], 'dmgTakenMul')).toBe(0.9)
    expect(spy).not.toHaveBeenCalled()
  })

  it('多层状态仍逐位走 Math.pow', () => {
    const spy = vi.spyOn(Math, 'pow')
    statusMulOf([s('zhongshang', 0.8, 3)], 'healTakenMul')
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith(0.8, 3)
  })

  it('无匹配状态返回 1', () => {
    expect(statusMulOf([], 'dmgTakenMul')).toBe(1)
  })
})
