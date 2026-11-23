import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, type StatusInstance } from '../shared/status'
import { reflectDamageOf } from '../shared/reflect'

const st = (id: StatusInstance['id'], mag: number): StatusInstance =>
  ({ id, remain: 9, mag, acc: 0, stacks: 1 })

describe('反伤状态：受击时把一部分伤害弹回攻击者', () => {
  it('反伤是有害还是有益由目录定，effect 为 reflect', () => {
    expect(STATUSES.fanshang.name).toBe('反伤')
    expect(STATUSES.fanshang.effect).toBe('reflect')
    expect(STATUSES.fanshang.harmful).toBe(false)
  })

  it('反伤量 = 受到伤害 × 反伤比例，向下取整', () => {
    expect(reflectDamageOf([st('fanshang', 0.3)], 100)).toBe(30)
    expect(reflectDamageOf([st('fanshang', 0.3)], 99)).toBe(29)
  })

  it('多条反伤取最强的一条，不相加', () => {
    expect(reflectDamageOf([st('fanshang', 0.3), st('fanshang', 0.5)], 100)).toBe(50)
  })

  it('到期的、脏的、未知的状态不反伤', () => {
    expect(reflectDamageOf([{ ...st('fanshang', 0.3), remain: 0 }], 100)).toBe(0)
    expect(reflectDamageOf([st('fanshang', Number.NaN)], 100)).toBe(0)
    expect(reflectDamageOf([st('fanshang', Number.POSITIVE_INFINITY)], 100)).toBe(0)
    expect(reflectDamageOf(undefined as unknown as StatusInstance[], 100)).toBe(0)
    expect(reflectDamageOf([], Number.NaN)).toBe(0)
  })

  it('可被 applyStatus 正常挂上', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'fanshang', 8, 0.3)
    expect(reflectDamageOf(list, 100)).toBe(30)
  })
})
