import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { moveDetailLines } from '../shared/moveDetail'

describe('moveDetail 招式详情多行', () => {
  it('持续伤害招式：一行说明加一行打满总量', () => {
    expect(moveDetailLines(findMoveByName('jianshi', '饮血剑舞')!)).toEqual([
      '饮血剑舞（1 级） · 单体 · 射程 60 · 冷却 7 秒 · 追魂 9 秒，每 3 秒 20 点伤害',
      '持续伤害打满共 60 点',
    ])
  })

  it('有条件加成的招式：说明行之后接条件加成行，无持续伤害则不写总量', () => {
    expect(moveDetailLines(findMoveByName('youxia', '追风逐电')!)).toEqual([
      '追风逐电（60 级） · 单体 · 射程 264 · 冷却 10 秒',
      '消耗目标身上的「追魂风箭」，每层追加 5 点伤害',
    ])
  })
})
