import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { lifestealTableOf } from '../shared/lifestealTable'

describe('lifestealTable 吸血随层数的对照表', () => {
  it('风驰箭走按追魂风箭层数吸血：0、半满、满层三行，比例取自 lifestealRatio', () => {
    expect(lifestealTableOf(findMoveByName('youxia', '风驰箭走')!)).toEqual([
      '0 层 吸血 10%',
      '5 层 吸血 35%',
      '10 层 吸血 60%',
    ])
  })

  it('没有吸血效果的招式返回空数组', () => {
    expect(lifestealTableOf(findMoveByName('jianshi', '饮血剑舞')!)).toEqual([])
  })
})
