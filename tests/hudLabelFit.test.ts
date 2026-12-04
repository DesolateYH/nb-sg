import { describe, expect, it } from 'vitest'
import { TARGET_NAME_UNITS, fitLabel, labelUnits } from '../client/ui/hudLabelFit'

/**
 * HUD 上的名字要按显示宽度截断：昵称最长 12 个汉字（约 24 个单位），
 * 原样塞进右对齐的「→ 目标」那行会撑出面板左边。截断按「汉字 2、其余 1」算宽，
 * 超出时末尾补「…」。
 */
describe('labelUnits — 显示宽度', () => {
  it('ASCII 每个字符算 1，汉字算 2', () => {
    expect(labelUnits('abc')).toBe(3)
    expect(labelUnits('猕猴')).toBe(4)
    expect(labelUnits('猕猴a')).toBe(5)
  })

  it('emoji 这类代理对算 2，不会被切成半个字', () => {
    expect(labelUnits('😀')).toBe(2)
  })
})

describe('fitLabel — 按宽度截断', () => {
  it('没超宽的原样返回', () => {
    expect(fitLabel('猕猴', 16)).toBe('猕猴')
    expect(fitLabel('ABCDEFGHIJKLMNOP', 16)).toBe('ABCDEFGHIJKLMNOP')
  })

  it('汉字超宽时截到剩余宽度，末尾补省略号，总宽不超过上限', () => {
    // 12 个汉字 = 24 单位；上限 16，留 1 给「…」，能放 7 个汉字（14 单位）
    expect(fitLabel('一二三四五六七八九十十一十二', 16)).toBe('一二三四五六七…')
  })

  it('ASCII 超宽时同样补省略号', () => {
    expect(fitLabel('abcdefghijklmnopqrstuvwxyz', 10)).toBe('abcdefghi…')
  })

  it('上限只有 1 时只剩省略号', () => {
    expect(fitLabel('猕猴', 1)).toBe('…')
  })

  it('emoji 不会被切开，装不下整个就留给省略号', () => {
    // 3 个 emoji = 6 单位，上限 4 留 1 给「…」，只能放 1 个 emoji（2 单位）
    expect(fitLabel('😀😀😀', 4)).toBe('😀…')
  })

  it('任意输入截断后宽度都不超过上限', () => {
    const samples = ['猕猴桃树精王', 'abcdefghijklmnop', '混a合b战c场d', '😀猕a猴b😀']
    for (const s of samples) {
      for (let max = 1; max <= 24; max++) {
        expect(labelUnits(fitLabel(s, max))).toBeLessThanOrEqual(max)
      }
    }
  })

  it('满配昵称（12 个汉字）按目标名上限截断后仍在上限内并带省略号', () => {
    const nick = '一二三四五六七八九十十一'
    const out = fitLabel(nick, TARGET_NAME_UNITS)
    expect(out.endsWith('…')).toBe(true)
    expect(labelUnits(out)).toBeLessThanOrEqual(TARGET_NAME_UNITS)
    expect(out).toBe('一二三四五六七…')
  })

  it('坏输入返回空串，不抛错', () => {
    expect(fitLabel(null as unknown as string, 10)).toBe('')
    expect(fitLabel(undefined as unknown as string, 10)).toBe('')
    expect(fitLabel('猕猴', NaN)).toBe('')
    expect(fitLabel('猕猴', 0)).toBe('')
    expect(fitLabel('猕猴', -3)).toBe('')
    expect(fitLabel('猕猴', Infinity)).toBe('')
  })
})
