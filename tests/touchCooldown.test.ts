import { describe, expect, it } from 'vitest'
import { touchCooldownTexts } from '../client/render/touchControls'

/**
 * 触屏技能按钮的冷却秒数。桌面技能栏在格子里印剩余秒数，触屏那颗只有一块
 * 扇形 —— 同一个信息两个端两种读法，手机上读不出「还剩几秒」。
 * 纯函数，node 直接测；画法在 TouchControls 里。
 */

describe('touchCooldownTexts', () => {
  it('冷却中按与桌面同一套读数规则输出秒数', () => {
    const t = touchCooldownTexts({
      skillCds: [12, 3.2], skillMax: [20, 10], locked: [false, false],
    })
    expect(t[0]).toBe('12') // >=10 秒取整
    expect(t[1]).toBe('3.2') // 一位小数
  })

  it('小于 0.05 秒但仍在走时显示 0.1，不显示 0.0', () => {
    const t = touchCooldownTexts({
      skillCds: [0.04], skillMax: [10], locked: [false],
    })
    expect(t[0]).toBe('0.1')
  })

  it('就绪（剩余 0）与未学会的格子都不印数字', () => {
    const t = touchCooldownTexts({
      skillCds: [0, 8], skillMax: [10, 10], locked: [false, true],
    })
    expect(t[0]).toBe('')
    expect(t[1]).toBe('')
  })

  it('坏读数不产出 NaN 文本，数组不齐也不抛', () => {
    const t = touchCooldownTexts({
      skillCds: [NaN, Infinity, 5], skillMax: [10, 10, 0], locked: [false, false, false],
    })
    expect(t[0]).toBe('')
    expect(t[1]).toBe('')
    expect(t[2]).toBe('')
    expect(() => touchCooldownTexts({
      skillCds: [], skillMax: [], locked: [],
    })).not.toThrow()
  })
})
