import { describe, expect, it } from 'vitest'
import { extendStatuses, statusRemainOf } from '../shared/statusDuration'
import { applyStatus, type StatusId, type StatusInstance } from '../shared/status'

const st = (id: StatusId, remain: number): StatusInstance =>
  ({ id, remain, mag: 1, acc: 0, stacks: 1 })

describe('状态延长：把指定异常的剩余时间续长（demo 自创）', () => {
  it('只延长指定 id，其他状态不动', () => {
    const list = [st('zhuihun', 3), st('fuzu', 2)]
    extendStatuses(list, ['zhuihun'], 4)
    expect(list[0].remain).toBe(7)
    expect(list[1].remain).toBe(2)
  })

  it('多条 id 一起延长，已到期的忽略', () => {
    const list = [st('zhuihun', 3), st('fuzu', 0), st('jiansu', 1)]
    extendStatuses(list, ['zhuihun', 'fuzu'], 2)
    expect(list[0].remain).toBe(5)
    expect(list[1].remain).toBe(0)
    expect(list[2].remain).toBe(1)
  })

  it('statusRemainOf 读存活状态的剩余秒数，读不到为 0', () => {
    expect(statusRemainOf([st('zhuihun', 3)], 'zhuihun')).toBe(3)
    expect(statusRemainOf([], 'zhuihun')).toBe(0)
    expect(statusRemainOf([st('zhuihun', 0)], 'zhuihun')).toBe(0)
  })

  it('脏输入不抛错不写 NaN', () => {
    const list = [st('zhuihun', 3)]
    extendStatuses(list, undefined as unknown as StatusId[], 5)
    expect(list[0].remain).toBe(3)
    extendStatuses(list, ['zhuihun'], Number.NaN)
    expect(list[0].remain).toBe(3)
    extendStatuses(undefined as unknown as StatusInstance[], ['zhuihun'], 5)
  })

  it('与 applyStatus 串起来：先挂再延长', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 3, 5)
    extendStatuses(list, ['zhuihun'], 6)
    expect(statusRemainOf(list, 'zhuihun')).toBe(9)
  })
})
