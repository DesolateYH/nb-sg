import { describe, expect, it } from 'vitest'
import { attackKeyLabel } from '../client/ui/hudLayout'
import { formatCooldown } from '../client/render/skillBar'

/**
 * 桌面左上「普攻」那一行的冷却读数。技能格与触屏「攻」按钮早就用
 * formatCooldown（10 秒以上取整、以下一位小数）；这一行原先固定 toFixed(1)，
 * 同一屏里两种读法（「12.3s」对「13」）。这里钉死它与格子读数一致。
 */
describe('普攻冷却读数与技能格一致', () => {
  it('10 秒以上取整（向上），和技能格同一口径', () => {
    expect(attackKeyLabel(false, '普攻', 12.3)).toBe('[右键] 普攻  13s')
  })

  it('10 秒以下保留一位小数', () => {
    expect(attackKeyLabel(false, '普攻', 3.24)).toBe('[右键] 普攻  3.2s')
  })

  it('很短的剩余时间不印 0.0（与格子一样至少 0.1）', () => {
    expect(attackKeyLabel(false, '普攻', 0.04)).toBe('[右键] 普攻  0.1s')
  })

  it('与 formatCooldown 逐值一致', () => {
    for (const cd of [0.04, 0.5, 1.5, 9.94, 10, 12.3, 59.1]) {
      expect(attackKeyLabel(true, '普攻', cd)).toBe(`[攻] 普攻  ${formatCooldown(cd, 1)}s`)
    }
  })
})
