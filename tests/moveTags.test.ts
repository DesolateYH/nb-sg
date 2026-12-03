import { describe, expect, it } from 'vitest'
import { MOVES } from '../shared/classes'
import { moveTagsOf, findMoveByName } from '../shared/moveTags'

const pick = (cls: keyof typeof MOVES, name: string) => {
  const m = MOVES[cls].moves.find((x) => x.name === name)
  if (!m) throw new Error(`missing ${name}`)
  return m
}

describe('moveTags 招式标签', () => {
  it('单体伤害带持续伤害标签，饮血剑舞挂追魂', () => {
    expect(moveTagsOf(pick('jianshi', '饮血剑舞'))).toEqual(['单体', '持续伤害'])
  })

  it('挂有害移速状态的招式带控制标签', () => {
    expect(moveTagsOf(pick('jianshi', '剑刃噬心'))).toEqual(['单体', '控制'])
  })

  it('范围伤害为群攻，阵法为阵法，清除与增益各归其类', () => {
    expect(moveTagsOf(pick('jianshi', '剑荡八荒'))).toEqual(['群攻'])
    expect(moveTagsOf(pick('youxia', '箭阵'))).toEqual(['阵法'])
    expect(moveTagsOf(pick('xianshushi', '太极清灵术'))).toEqual(['清除'])
    expect(moveTagsOf(pick('xianshushi', '玄冰护盾'))).toEqual(['增益'])
  })

  it('按名字查招式，找不到返回 null', () => {
    expect(findMoveByName('jianshi', '剑荡八荒')?.level).toBe(25)
    expect(findMoveByName('jianshi', '不存在')).toBeNull()
    expect(findMoveByName('nope' as never, '剑荡八荒')).toBeNull()
  })
})
