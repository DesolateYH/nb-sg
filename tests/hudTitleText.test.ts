import { describe, expect, it } from 'vitest'
import { TITLE_UNITS, hudTitleText, labelUnits } from '../client/ui/hudLabelFit'

/**
 * 左上角标题行「职业 · 昵称」。14px 字号下，满配昵称（12 个汉字）加职业名会
 * 撑到右侧的等级字上。这里只截昵称、保留职业名，省略号补在昵称末尾。
 */
describe('hudTitleText — 标题行截断', () => {
  it('没超宽时与原来的「职业 · 昵称」写法完全一致', () => {
    expect(hudTitleText('阴阳士', '猕猴')).toBe('阴阳士 · 猕猴')
  })

  it('满配昵称超宽时只截昵称，总宽不超过标题上限', () => {
    const out = hudTitleText('阴阳士', '一二三四五六七八九十十一')
    expect(out.startsWith('阴阳士 · ')).toBe(true)
    expect(out.endsWith('…')).toBe(true)
    expect(labelUnits(out)).toBeLessThanOrEqual(TITLE_UNITS)
  })

  it('昵称为空时保留「职业 · 」的原样写法', () => {
    expect(hudTitleText('阴阳士', '')).toBe('阴阳士 · ')
  })

  it('坏输入不抛错，职业名非字符串时不印 undefined', () => {
    expect(hudTitleText(undefined as unknown as string, '猕猴')).not.toContain('undefined')
    expect(hudTitleText('阴阳士', null as unknown as string)).toBe('阴阳士 · ')
  })
})
