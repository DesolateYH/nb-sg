import { describe, it, expect } from 'vitest'
import { petTrainGain } from '../shared/petTraining'

describe('petTrainGain 负数的今日次数必须拒绝（否则可无限训练）', () => {
  it('usedToday 为有限负数时按已满拒绝，不给经验', () => {
    expect(petTrainGain('shadai', 1, -10)).toEqual({ ok: false, reason: 'cap', exp: 0 })
    expect(petTrainGain('shadai', 1, -1)).toEqual({ ok: false, reason: 'cap', exp: 0 })
  })

  it('usedToday 为 0 仍然可以训练（边界不误伤）', () => {
    expect(petTrainGain('shadai', 1, 0)).toEqual({ ok: true, reason: 'ok', exp: 10 })
  })
})
