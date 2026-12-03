import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { moveTooltipOf } from '../shared/moveTooltip'

describe('moveTooltip 招式一行说明', () => {
  it('饮血剑舞：等级、原型、射程、冷却与异常效果连成一行', () => {
    const m = findMoveByName('jianshi', '饮血剑舞')!
    expect(moveTooltipOf(m)).toBe('饮血剑舞（1 级） · 单体 · 射程 60 · 冷却 7 秒 · 追魂 9 秒，每 3 秒 20 点伤害')
  })

  it('有蓄气的招式多一段蓄气秒数', () => {
    const m = findMoveByName('yinyangshi', '狂炎涌')!
    expect(moveTooltipOf(m)).toContain('· 蓄气 0.6 秒')
  })
})
