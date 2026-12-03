import { describe, expect, it } from 'vitest'
import { MOVES } from '../shared/classes'
import { cycleSecondsOf, dmgPerSecondOf, moveCompareRows } from '../shared/moveCompare'

describe('moveCompare 招式收益对比', () => {
  it('一轮时长 = 冷却 + 蓄气（demo 口径），非法值归零', () => {
    expect(cycleSecondsOf({ cd: 6, castTime: 0.6 } as never)).toBeCloseTo(6.6)
    expect(cycleSecondsOf({ cd: 7, castTime: 0 } as never)).toBe(7)
    expect(cycleSecondsOf({ cd: NaN, castTime: -1 } as never)).toBe(0)
  })

  it('每秒伤害 = 伤害倍率 ÷ 一轮时长，保留两位；治疗类返回 null', () => {
    const fire = MOVES.yinyangshi.moves[0]
    expect(dmgPerSecondOf(fire)).toBe(0.17)
    const jian = MOVES.jianshi.moves[0]
    expect(dmgPerSecondOf(jian)).toBe(0.14)
    const heal = MOVES.xianshushi.moves[1]
    expect(dmgPerSecondOf(heal)).toBeNull()
    // 1.65 ÷ 6 = 0.275，半数必须进位成 0.28，不能被浮点误差舍成 0.27
    const chop = MOVES.haojie.moves.find((m) => m.name === '力斩千钧')!
    expect(dmgPerSecondOf(chop)).toBe(0.28)
  })

  it('对比表按等级升序，每行带中文大类与原型名', () => {
    const rows = moveCompareRows('jianshi')
    expect(rows.map((r) => r.name)).toEqual(MOVES.jianshi.moves.map((m) => m.name))
    expect(rows[0]).toMatchObject({ name: '饮血剑舞', level: 1, role: '伤害', kind: '单体', perSec: 0.14 })
    expect(rows.every((r) => r.perSec !== null)).toBe(true)
  })

  it('未知职业返回空表', () => {
    expect(moveCompareRows('nope' as never)).toEqual([])
  })
})
