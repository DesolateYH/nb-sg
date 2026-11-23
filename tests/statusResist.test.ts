import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, type StatusInstance } from '../shared/status'
import { resistDuration, resistRatioOf, RESIST_CAP } from '../shared/statusResist'

const st = (id: StatusInstance['id'], mag: number, remain = 9): StatusInstance =>
  ({ id, remain, mag, acc: 0, stacks: 1 })

describe('状态抗性：缩短挂到身上的异常时长（demo 自创）', () => {
  it('kangxing 是有益的抗性状态', () => {
    expect(STATUSES.kangxing.name).toBe('抗性')
    expect(STATUSES.kangxing.effect).toBe('statusResist')
    expect(STATUSES.kangxing.harmful).toBe(false)
  })

  it('抗性取最强一条，封顶 80%', () => {
    expect(resistRatioOf([])).toBe(0)
    expect(resistRatioOf([st('kangxing', 0.3)])).toBeCloseTo(0.3, 10)
    expect(resistRatioOf([st('kangxing', 0.3), st('kangxing', 0.5)])).toBeCloseTo(0.5, 10)
    expect(resistRatioOf([st('kangxing', 10)])).toBe(RESIST_CAP)
  })

  it('受影响的异常时长按比例缩短，到 0 则完全免疫', () => {
    expect(resistDuration(10, [st('kangxing', 0.3)])).toBeCloseTo(7, 10)
    expect(resistDuration(10, [])).toBe(10)
    // 抗性封顶 80%，所以再高的 mag 也会留 20% 时长，不会完全免疫
    expect(resistDuration(10, [st('kangxing', 1)])).toBeCloseTo(2, 10)
  })

  it('到期/脏状态不提供抗性', () => {
    expect(resistRatioOf([{ ...st('kangxing', 0.5), remain: 0 }])).toBe(0)
    expect(resistRatioOf([st('kangxing', Number.NaN)])).toBe(0)
    expect(resistDuration(Number.NaN, [])).toBe(0)
  })

  it('applyStatus 挂上后立刻生效', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'kangxing', 9, 0.5)
    expect(resistDuration(8, list)).toBeCloseTo(4, 10)
  })
})
