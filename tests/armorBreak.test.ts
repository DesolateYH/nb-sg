import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, type StatusInstance } from '../shared/status'
import { defenseOf, defensePenaltyOf, effectiveDefenseOf } from '../shared/defense'
import { ZERO_ATTRS, type Attrs } from '../shared/attrs'

const a = (tizhi: number): Attrs => ({ ...ZERO_ATTRS, tizhi })
const st = (id: StatusInstance['id'], mag: number, remain = 9): StatusInstance =>
  ({ id, remain, mag, acc: 0, stacks: 1 })

describe('破甲：减益状态拆掉部分防御', () => {
  it('破甲是有害的防御下降状态', () => {
    expect(STATUSES.pojia.name).toBe('破甲')
    expect(STATUSES.pojia.effect).toBe('defenseDown')
    expect(STATUSES.pojia.harmful).toBe(true)
  })

  it('defensePenaltyOf 汇总破甲点数，同方向取最强不相加', () => {
    expect(defensePenaltyOf([st('pojia', 20)])).toBe(20)
    expect(defensePenaltyOf([st('pojia', 20), st('pojia', 30)])).toBe(30)
    expect(defensePenaltyOf([])).toBe(0)
  })

  it('有效防御 = 体质防御 − 破甲，且不低于 0', () => {
    expect(effectiveDefenseOf(a(100), [st('pojia', 20)])).toBe(30)
    expect(effectiveDefenseOf(a(40), [st('pojia', 100)])).toBe(0)
    expect(effectiveDefenseOf(a(100), [])).toBe(defenseOf(a(100)))
  })

  it('到期/未知/脏状态不破甲', () => {
    expect(defensePenaltyOf([{ ...st('pojia', 20), remain: 0 }])).toBe(0)
    expect(defensePenaltyOf([st('pojia', Number.NaN)])).toBe(0)
    expect(defensePenaltyOf([null as unknown as StatusInstance])).toBe(0)
    expect(defensePenaltyOf(undefined as unknown as StatusInstance[])).toBe(0)
  })

  it('applyStatus 挂上破甲后立刻影响有效防御', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'pojia', 9, 20)
    expect(effectiveDefenseOf(a(100), list)).toBe(30)
  })
})
