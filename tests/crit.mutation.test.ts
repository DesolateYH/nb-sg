import { describe, expect, it } from 'vitest'
import { forcedCritFromStatuses } from '../shared/crit'

describe('暴击变异硬化：空状态项守卫', () => {
  it('状态列表为非数组或含空项时不抛错，判为不强制暴击', () => {
    expect(forcedCritFromStatuses(null as never)).toBe(false)
    expect(forcedCritFromStatuses([null] as never)).toBe(false)
    // 非数组的判定集合同样判为不强制暴击
    expect(forcedCritFromStatuses([], null as never)).toBe(false)
    // 函数对象带 id 不是状态记录（非 object），不得强制暴击
    const fakeStatus = Object.assign(() => 0, { id: 'fuzu', remain: 5 })
    expect(forcedCritFromStatuses([fakeStatus] as never)).toBe(false)
  })
})
