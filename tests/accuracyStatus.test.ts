import { describe, expect, it } from 'vitest'
import { accuracyFromStatuses, evasionFromStatuses } from '../shared/accuracy'
import { applyStatus, type StatusInstance } from '../shared/status'

const st = (id: StatusInstance['id'], mag: number, remain = 9): StatusInstance =>
  ({ id, remain, mag, acc: 0, stacks: 1 })

describe('命中/回避点数从状态列表现算', () => {
  it('破邪加命中、颤栗减命中，两者相抵', () => {
    expect(accuracyFromStatuses([st('poxie', 40)])).toBe(40)
    expect(accuracyFromStatuses([st('zhanli', 10)])).toBe(-10)
    expect(accuracyFromStatuses([st('poxie', 40), st('zhanli', 10)])).toBe(30)
  })

  it('轻灵只加回避，不混进命中', () => {
    expect(evasionFromStatuses([st('qingling', 8)])).toBe(8)
    expect(accuracyFromStatuses([st('qingling', 8)])).toBe(0)
  })

  it('到期的、脏的、未知的状态不算数', () => {
    expect(accuracyFromStatuses([st('poxie', 40, 0)])).toBe(0)
    expect(accuracyFromStatuses([st('poxie', Number.NaN)])).toBe(0)
    expect(accuracyFromStatuses([null as unknown as StatusInstance])).toBe(0)
    expect(accuracyFromStatuses(undefined as unknown as StatusInstance[])).toBe(0)
  })

  it('与 applyStatus 连起来：挂上即生效，到期即失效', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'poxie', 5, 40)
    applyStatus(list, 'qingling', 5, 8)
    expect(accuracyFromStatuses(list)).toBe(40)
    expect(evasionFromStatuses(list)).toBe(8)
  })
})
