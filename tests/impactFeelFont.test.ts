import { describe, it, expect } from 'vitest'
import { damagePopFontSize, DAMAGE_FONT_MAX, DAMAGE_FONT_MIN } from '../client/render/impactFeel'

/**
 * 伤害数字字号。原来内联在 popDamage 里：`heavy ? 21 : min(19, 13+floor(amount/12))`。
 * 抽出来是为了钉住两件事：字号随伤害单调增长但有上限（不然一个暴击占满屏幕），
 * 以及 NaN 不能透传成 `NaNpx` 让 Phaser 静默画出垃圾。
 */
describe('damagePopFontSize', () => {
  it('重击恒为加粗大字号', () => {
    expect(damagePopFontSize(1, true)).toBe(21)
    expect(damagePopFontSize(1000, true)).toBe(21)
  })

  it('普通伤害每 12 点涨 1px，从 13px 起、19px 封顶', () => {
    expect(DAMAGE_FONT_MIN).toBe(13)
    expect(DAMAGE_FONT_MAX).toBe(19)
    expect(damagePopFontSize(0, false)).toBe(13)
    expect(damagePopFontSize(11, false)).toBe(13)
    expect(damagePopFontSize(12, false)).toBe(14)
    expect(damagePopFontSize(72, false)).toBe(19)
    expect(damagePopFontSize(1000, false)).toBe(19)
  })

  it('NaN 退化为最小字号；+Infinity 仍按封顶处理（保留旧比较结果）', () => {
    expect(damagePopFontSize(Number.NaN, false)).toBe(13)
    expect(damagePopFontSize(Number.POSITIVE_INFINITY, false)).toBe(19)
  })
})
