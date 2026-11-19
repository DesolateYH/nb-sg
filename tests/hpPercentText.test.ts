import { describe, expect, it } from 'vitest'
import { hpPercentText } from '../client/ui/hudLayout'

/**
 * 血条上那行百分比。原来只印「45 / 90」，玩家还得自己换算还剩几成 ——
 * 混战时想一眼知道的是「快没血了没有」。百分比从 hp/maxHp 现算，坏读数
 * 不印 NaN/Infinity。
 */

describe('hpPercentText', () => {
  it('按比例四舍五入成整数百分比', () => {
    expect(hpPercentText(45, 90)).toBe('50%')
    expect(hpPercentText(1, 3)).toBe('33%')
    expect(hpPercentText(90, 90)).toBe('100%')
  })

  it('夹到 0..100，坏读数返回空串', () => {
    expect(hpPercentText(-5, 90)).toBe('0%')
    expect(hpPercentText(200, 90)).toBe('100%')
    expect(hpPercentText(50, 0)).toBe('')
    expect(hpPercentText(NaN, 90)).toBe('')
    expect(hpPercentText(50, Infinity)).toBe('')
  })
})
