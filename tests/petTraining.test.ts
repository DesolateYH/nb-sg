import { describe, it, expect } from 'vitest'
import { petTrainGain, PET_TRAIN_DAILY_CAP } from '../shared/petTraining'

describe('petTraining 宠物训练道具（demo 自创数值）', () => {
  it('沙袋不限等级，每次给 10 点经验', () => {
    expect(petTrainGain('shadai', 1, 0)).toEqual({ ok: true, reason: 'ok', exp: 10 })
  })

  it('灵球要宠物 5 级以上才能用，4 级被拒且不给经验', () => {
    expect(petTrainGain('lingqiu', 4, 0)).toEqual({ ok: false, reason: 'level', exp: 0 })
    expect(petTrainGain('lingqiu', 5, 0)).toEqual({ ok: true, reason: 'ok', exp: 20 })
  })

  it('雪晶要 10 级以上，给 40 点经验', () => {
    expect(petTrainGain('xuejing', 9, 0)).toEqual({ ok: false, reason: 'level', exp: 0 })
    expect(petTrainGain('xuejing', 10, 0)).toEqual({ ok: true, reason: 'ok', exp: 40 })
  })

  it('每只宠物每天最多训练 PET_TRAIN_DAILY_CAP 次，满了即拒', () => {
    expect(petTrainGain('shadai', 1, PET_TRAIN_DAILY_CAP - 1).ok).toBe(true)
    expect(petTrainGain('shadai', 1, PET_TRAIN_DAILY_CAP)).toEqual({ ok: false, reason: 'cap', exp: 0 })
  })

  it('未知道具（含原型链键与非字符串）一律拒绝', () => {
    for (const bad of ['toString', 'constructor', '__proto__', 'nope', null, 3]) {
      expect(petTrainGain(bad, 20, 0)).toEqual({ ok: false, reason: 'unknown', exp: 0 })
    }
  })

  it('今日次数非有限时按已满处理（宁可不给），宠物等级非有限按 1 级、超过上限夹到 30', () => {
    expect(petTrainGain('shadai', 1, Number.NaN)).toEqual({ ok: false, reason: 'cap', exp: 0 })
    expect(petTrainGain('shadai', Number.NaN, 0)).toEqual({ ok: true, reason: 'ok', exp: 10 })
    expect(petTrainGain('xuejing', 999, 0)).toEqual({ ok: true, reason: 'ok', exp: 40 })
  })
})
