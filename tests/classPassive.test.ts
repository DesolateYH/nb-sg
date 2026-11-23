import { describe, expect, it } from 'vitest'
import { CLASS_PASSIVES, passiveBonusAt, passiveOf } from '../shared/classPassive'
import { CLASS_IDS } from '../shared/classes'
import type { ClassId } from '../shared/types'

describe('职业被动：到达等级阈值解锁职业特色加成（demo 自创）', () => {
  it('六职业都有被动配置', () => {
    for (const id of CLASS_IDS) expect(CLASS_PASSIVES[id].length).toBeGreaterThan(0)
  })

  it('未达等级不解锁，达到阈值解锁', () => {
    expect(passiveOf('jianshi', 9)).toBeNull()
    expect(passiveOf('jianshi', 10)?.name).toBeTruthy()
    expect(passiveOf('haojie', 20)).toBeTruthy()
  })

  it('累计加成随等级解锁的被动条数增长', () => {
    const b9 = passiveBonusAt('jianshi', 9)
    const b10 = passiveBonusAt('jianshi', 10)
    const b30 = passiveBonusAt('jianshi', 30)
    expect(b10.wuli + b10.zhili + b10.tizhi + b10.minjie)
      .toBeGreaterThan(b9.wuli + b9.zhili + b9.tizhi + b9.minjie)
    expect(b30.wuli + b30.zhili + b30.tizhi + b30.minjie)
      .toBeGreaterThan(b10.wuli + b10.zhili + b10.tizhi + b10.minjie)
  })

  it('未知职业与脏等级不抛错', () => {
    expect(passiveOf('nope' as ClassId, 10)).toBeNull()
    expect(passiveOf('jianshi', Number.NaN)).toBeNull()
    expect(passiveBonusAt('nope' as ClassId, 50))
      .toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })
})
