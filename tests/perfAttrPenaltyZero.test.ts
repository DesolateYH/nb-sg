import { describe, it, expect } from 'vitest'
import { attrPenaltyOf, ZERO_PENALTY } from '../shared/status'

/**
 * 性能：attrPenaltyOf 每次都造一个全零对象，而绝大多数实体没有属性削减状态。
 * 与 ZERO_ATTRS 同一套路：无削减时返回冻结的共享常量，省掉分配。
 */
describe('attrPenaltyOf 空列表复用常量', () => {
  it('空列表返回共享的 ZERO_PENALTY', () => {
    expect(attrPenaltyOf([])).toBe(ZERO_PENALTY)
  })

  it('非数组或全是无关状态也返回共享常量', () => {
    expect(attrPenaltyOf(null as never)).toBe(ZERO_PENALTY)
    expect(attrPenaltyOf([{ id: 'zhongdu', mag: 3, remain: 1, stacks: 1, acc: 0 }])).toBe(ZERO_PENALTY)
  })

  it('有属性削减状态时仍逐位算出负值', () => {
    expect(attrPenaltyOf([{ id: 'shuairuo', mag: 5, remain: 9, stacks: 1, acc: 0 }])).toEqual({
      wuli: -5, zhili: -5, tizhi: 0, minjie: 0,
    })
  })
})
