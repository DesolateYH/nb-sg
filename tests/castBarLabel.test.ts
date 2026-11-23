import { describe, expect, it } from 'vitest'
import { castBarLabel } from '../client/ui/hudLayout'
import { moveOf } from '../shared/classes'
import type { ClassId } from '../shared/types'

/**
 * HUD 蓄气条上的招式名。条本身只是一条橙色的进度，不说是哪一招 ——
 * 桌面上技能栏那一格会高亮，可触屏端桌面技能栏是隐藏的，手机上蓄气时
 * 根本不知道在蓄哪一招。名字从 moveOf 现算，和技能栏同一处出处。
 */

describe('castBarLabel', () => {
  it('合法槽位给出招式名', () => {
    const move = moveOf('jianshi', 0)!
    expect(castBarLabel('jianshi', 0)).toContain(move.name)
    expect(castBarLabel('yinyangshi', 0)).toContain(moveOf('yinyangshi', 0)!.name)
  })

  it('没在蓄气（槽位 -1）返回空串', () => {
    expect(castBarLabel('jianshi', -1)).toBe('')
  })

  it('非法槽位（非整数/越界）返回空串', () => {
    expect(castBarLabel('jianshi', 1.5)).toBe('')
    expect(castBarLabel('jianshi', 999)).toBe('')
    expect(castBarLabel('jianshi', NaN)).toBe('')
  })

  it('未知职业返回空串，不抛错', () => {
    expect(castBarLabel('not-a-class' as ClassId, 0)).toBe('')
  })
})
