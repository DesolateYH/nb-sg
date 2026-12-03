import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { consumeTableLines } from '../shared/consumeTable'

describe('consumeTable 消耗层数的对照表', () => {
  it('追风逐电：0 层、半满、满层的追加伤害三行', () => {
    expect(consumeTableLines(findMoveByName('youxia', '追风逐电')!)).toEqual([
      '0 层 追加 0 点',
      '5 层 追加 25 点',
      '10 层 追加 50 点',
    ])
  })

  it('不消耗层数的招式返回空数组', () => {
    expect(consumeTableLines(findMoveByName('jianshi', '饮血剑舞')!)).toEqual([])
  })
})
