import { describe, expect, it } from 'vitest'
import { castRemainText } from '../client/ui/hudLayout'

/**
 * 蓄气条上的剩余秒数。条只给进度，玩家不知道「还要站多久才能放」——
 * 而被打断整条丢失时，这个数正是决定要不要躲的关键信息。坏读数不印 NaN。
 */

describe('castRemainText', () => {
  it('给出一位小数的剩余秒数', () => {
    expect(castRemainText(1.25)).toBe('1.3s')
    expect(castRemainText(0.6)).toBe('0.6s')
  })

  it('没在蓄气 / 坏读数返回空串', () => {
    expect(castRemainText(0)).toBe('')
    expect(castRemainText(-1)).toBe('')
    expect(castRemainText(NaN)).toBe('')
    expect(castRemainText(Infinity)).toBe('')
  })
})
