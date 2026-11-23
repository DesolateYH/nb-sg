import { describe, it, expect, vi, afterEach } from 'vitest'
import { auraFor } from '../client/render/statusAura'

/**
 * 性能：drawStatusAura 对同屏每个实体每帧都调 auraFor。绝大多数实体没有状态，
 * 但旧实现仍然建 Map、展开 values、排序、切片——空列表上一次无用功都没有省。
 * 用 spy 数 Array.prototype.sort 的调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('auraFor 空列表早退', () => {
  it('没有状态时一次排序都不做，且结果是空数组', () => {
    const spy = vi.spyOn(Array.prototype, 'sort')
    const out = auraFor([])
    expect(spy).not.toHaveBeenCalled()
    expect(out).toEqual([])
  })

  it('有状态时仍按优先级排序并受 max 限制（早退不能吃掉正常路径）', () => {
    const out = auraFor([
      { id: 'zhuihun', remain: 3, mag: 5, stacks: 1 },
      { id: 'hunmi', remain: 2, mag: 0, stacks: 1 },
    ])
    expect(out.length).toBe(2)
    // 昏迷（actionBlock→block）优先级 0，排在追魂（dot）之前
    expect(out[0]!.id).toBe('hunmi')
    expect(auraFor([{ id: 'hunmi', remain: 1, mag: 0, stacks: 1 }], 0)).toEqual([])
  })
})
