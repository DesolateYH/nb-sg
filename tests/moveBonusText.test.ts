import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { bonusLinesOf } from '../shared/moveBonusText'
import type { ClassId } from '../shared/types'

const get = (cls: ClassId, name: string) => {
  const m = findMoveByName(cls, name)
  if (!m) throw new Error(`missing ${name}`)
  return m
}

describe('moveBonusText 条件加成说明', () => {
  it('追风逐电：消耗追魂风箭层数追加伤害', () => {
    expect(bonusLinesOf(get('youxia', '追风逐电'))).toEqual([
      '消耗目标身上的「追魂风箭」，每层追加 5 点伤害',
    ])
  })

  it('风驰箭走：按追魂风箭层数吸血，基础 10%，每层 +5%', () => {
    expect(bonusLinesOf(get('youxia', '风驰箭走'))).toEqual([
      '按目标身上「追魂风箭」的层数吸血，基础 10%，每层 +5%',
    ])
  })

  it('星火长羽：低血追加、以及带任一异常必定暴击两行', () => {
    expect(bonusLinesOf(get('youxia', '星火长羽'))).toEqual([
      '目标生命低于 30% 时追加 40 点伤害',
      '目标身上带有「追魂」「追魂风箭」「缚足」之一时必定暴击',
    ])
  })

  it('灵飞尊威与铃引秘箓：高血追加与破盾追加', () => {
    expect(bonusLinesOf(get('huanling', '灵飞尊威'))).toEqual(['目标生命高于 70% 时追加 40 点伤害'])
    expect(bonusLinesOf(get('huanling', '铃引秘箓'))).toEqual(['目标有护盾时直接击破，追加 30 点伤害'])
  })

  it('没有条件加成的招式返回空数组', () => {
    expect(bonusLinesOf(get('jianshi', '饮血剑舞'))).toEqual([])
  })
})
