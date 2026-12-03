import { describe, expect, it } from 'vitest'
import { groupedCount, groupedPair } from '../client/ui/hudCount'
import { ATTACK, WUZHU } from '../client/ui/hudLayout'

describe('groupedCount', () => {
  it('小于一千的数原样印出，不加分隔符', () => {
    expect(groupedCount(0)).toBe('0')
    expect(groupedCount(7)).toBe('7')
    expect(groupedCount(999)).toBe('999')
  })

  it('每三位加一个千分位逗号，方便一眼读出五铢的量级', () => {
    expect(groupedCount(1000)).toBe('1,000')
    expect(groupedCount(12345)).toBe('12,345')
    expect(groupedCount(1234567)).toBe('1,234,567')
  })

  it('小数向下取整，与血量/五铢的整数读数口径一致', () => {
    expect(groupedCount(1234.9)).toBe('1,234')
  })

  it('超过安全整数范围时仍按数位精确印出，不走科学计数法', () => {
    expect(groupedCount(1e21)).toBe('1,000,000,000,000,000,000,000')
    expect(groupedCount(Number.MAX_SAFE_INTEGER)).toBe('9,007,199,254,740,991')
  })

  it('非有限或负数的坏读数退化为占位符，不印 NaN / Infinity', () => {
    expect(groupedCount(NaN)).toBe('—')
    expect(groupedCount(Infinity)).toBe('—')
    expect(groupedCount(-Infinity)).toBe('—')
    expect(groupedCount(-5)).toBe('—')
  })
})

describe('groupedPair 「当前 / 上限」读数', () => {
  it('两边都按千分位写，中间是 HUD 既有的 " / " 写法', () => {
    expect(groupedPair(50, 100)).toBe('50 / 100')
    expect(groupedPair(1234, 5000)).toBe('1,234 / 5,000')
  })

  it('任一边坏了就整边占位，不让一半数字一半 NaN', () => {
    expect(groupedPair(NaN, 5000)).toBe('— / 5,000')
    expect(groupedPair(10, Infinity)).toBe('10 / —')
  })
})

/** 粗略估宽：CJK 12px 一字，数字 7px，逗号 4px。只用来判断会不会压到右边那一列 */
function roughWidth(s: string): number {
  let w = 0
  for (const ch of s) w += /[一-鿿]/.test(ch) ? 12 : ch === ',' ? 4 : 7
  return w
}

describe('五铢读数与普攻同一行时不压线', () => {
  it('最长 8 位五铢（含千分位）的估宽不超过普攻的左起点', () => {
    const text = `五铢 ${groupedCount(99_999_999)}`
    expect(roughWidth(text)).toBeLessThanOrEqual(ATTACK.x - WUZHU.x)
  })
})
