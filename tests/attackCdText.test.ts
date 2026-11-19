import { describe, expect, it } from 'vitest'
import { attackCdText } from '../client/render/touchControls'

/**
 * 触屏「攻」按钮的冷却秒数。技能按钮已经补了秒数（另一轮），普攻那颗
 * 只有一块扇形 —— 同一个信息两种读法。复用桌面同一套 formatCooldown。
 */

describe('attackCdText', () => {
  it('与桌面技能栏同一套读数', () => {
    expect(attackCdText(12, 20)).toBe('12')
    expect(attackCdText(3.2, 10)).toBe('3.2')
    expect(attackCdText(0.04, 10)).toBe('0.1')
  })

  it('就绪 / 坏读数不印字', () => {
    expect(attackCdText(0, 10)).toBe('')
    expect(attackCdText(5, 0)).toBe('')
    expect(attackCdText(NaN, 10)).toBe('')
    expect(attackCdText(Infinity, 10)).toBe('')
  })
})
