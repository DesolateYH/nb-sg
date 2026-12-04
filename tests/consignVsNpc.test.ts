import { describe, expect, it } from 'vitest'
import { consignVsNpc } from '../shared/consignVsNpc'
import { consignmentDeposit, consignmentPayout } from '../shared/consignment'
import { BUYBACK } from '../shared/npc'

describe('consignVsNpc 寄售一批到手 vs 货郎整批收购', () => {
  it('寄售每件扣 8% 手续费，再扣一次上架押金；货郎按收购价整批算', () => {
    // tiejian 收购价 50。寄售 100 一件到手 92，两件 184，押金 12（1 格 30 分钟）→ 172
    const r = consignVsNpc('tiejian', 100, 2, 1, 30)
    expect(r).toEqual({ units: 2, consignNet: 172, npc: 100, better: 'consign', diff: 72 })
  })

  it('货郎更划算时 better 为 npc', () => {
    // 寄售 40 一件到手 37，扣押金 12 → 25，低于货郎 50
    const r = consignVsNpc('tiejian', 40, 1, 1, 30)
    expect(r).toEqual({ units: 1, consignNet: 25, npc: 50, better: 'npc', diff: 25 })
  })

  it('两边相等时 better 为 tie', () => {
    // 寄售 67 一件到手 62，扣押金 12 → 50，与货郎 50 持平
    const r = consignVsNpc('tiejian', 67, 1, 1, 30)
    expect(r?.better).toBe('tie')
    expect(r?.diff).toBe(0)
  })

  it('押金用夹过的格数与时长，与真实上架收费一致', () => {
    const r = consignVsNpc('tiejian', 100, 3, 99, 10000)
    const expected = 3 * consignmentPayout(100) - consignmentDeposit(99, 10000)
    expect(r?.consignNet).toBe(expected)
  })

  it('货郎不收的、未知的、原型链键返回 null', () => {
    expect(consignVsNpc('constructor', 100, 1, 1, 30)).toBeNull()
    expect(consignVsNpc('toString', 100, 1, 1, 30)).toBeNull()
    expect(consignVsNpc('no_such_item', 100, 1, 1, 30)).toBeNull()
    expect(Object.prototype.hasOwnProperty.call(BUYBACK, 'tiejian')).toBe(true)
  })

  it('单价非正整数、件数非正整数返回 null', () => {
    expect(consignVsNpc('tiejian', 0, 1, 1, 30)).toBeNull()
    expect(consignVsNpc('tiejian', -5, 1, 1, 30)).toBeNull()
    expect(consignVsNpc('tiejian', 12.5, 1, 1, 30)).toBeNull()
    expect(consignVsNpc('tiejian', 100, 0, 1, 30)).toBeNull()
    expect(consignVsNpc('tiejian', 100, 1.5, 1, 30)).toBeNull()
  })

  it('乘积超出安全整数范围时返回 null，而不是给出失真的数', () => {
    expect(consignVsNpc('tiejian', 1000, Number.MAX_SAFE_INTEGER, 1, 30)).toBeNull()
  })
})
