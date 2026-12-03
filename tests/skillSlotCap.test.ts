import { describe, expect, it } from 'vitest'
import { MAX_SKILL_SLOTS } from '../shared/constants'
import { skillSlotCapLine } from '../shared/skillSlotCap'

describe('skillSlotCap 技能栏槽位占用说明', () => {
  it('未满的职业写出已用槽数与上限', () => {
    expect(skillSlotCapLine('jianshi')).toBe(`技能 7/${MAX_SKILL_SLOTS} 槽`)
  })

  it('招式数占满上限的职业标出已满', () => {
    expect(skillSlotCapLine('youxia')).toBe(`技能 ${MAX_SKILL_SLOTS}/${MAX_SKILL_SLOTS} 槽（已满）`)
  })

  it('未知职业返回空串', () => {
    expect(skillSlotCapLine('nope' as never)).toBe('')
  })
})
