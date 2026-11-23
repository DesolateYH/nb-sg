import { describe, it, expect, vi, afterEach } from 'vitest'
import { actionBlockedOf, type StatusInstance } from '../shared/status'

/**
 * 性能：actionBlockedOf 每个实体每帧/子步都调，用 .some 每次建一个闭包并走迭代器协议。
 * 等价的 for 循环不分配闭包，短命中时同样早退。
 */
afterEach(() => vi.restoreAllMocks())

const s = (id: string): StatusInstance => ({ id, mag: 1, remain: 1, stacks: 1, acc: 0 } as unknown as StatusInstance)

describe('actionBlockedOf 用 for 代替 some', () => {
  it('命中时不触发 Array.prototype.some', () => {
    const spy = vi.spyOn(Array.prototype, 'some')
    expect(actionBlockedOf([s('zhongdu'), s('hunmi'), s('zaisheng')])).toBe(true)
    expect(spy).not.toHaveBeenCalled()
  })

  it('未命中同样返回 false', () => {
    expect(actionBlockedOf([s('zhongdu'), s('zaisheng')])).toBe(false)
  })

  it('非数组 / 未知 id / 坏形状仍返回 false', () => {
    expect(actionBlockedOf(null as never)).toBe(false)
    expect(actionBlockedOf([s('unknown')])).toBe(false)
    expect(actionBlockedOf([null as never])).toBe(false)
  })
})
