import { describe, expect, it } from 'vitest'
import { splitSoulDamage, SOUL_LINK_MAX } from '../shared/soulLink'

describe('灵魂链接：伤害在多个目标间分摊（demo 自创）', () => {
  it('无链接时全部由主目标承担', () => {
    expect(splitSoulDamage(100, 0)).toEqual({ primary: 100, others: [] })
  })

  it('每多一个链接目标多分一份，余数留给主目标', () => {
    expect(splitSoulDamage(100, 1)).toEqual({ primary: 50, others: [50] })
    expect(splitSoulDamage(100, 2)).toEqual({ primary: 34, others: [33, 33] })
    expect(splitSoulDamage(101, 2)).toEqual({ primary: 35, others: [33, 33] })
  })

  it('链接数封顶 4', () => {
    expect(SOUL_LINK_MAX).toBe(4)
    expect(splitSoulDamage(100, 100).others).toHaveLength(4)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(splitSoulDamage(Number.NaN, 2)).toEqual({ primary: 0, others: [] })
    expect(splitSoulDamage(-5, 2)).toEqual({ primary: 0, others: [] })
    expect(splitSoulDamage(100, Number.NaN)).toEqual({ primary: 100, others: [] })
  })
})
