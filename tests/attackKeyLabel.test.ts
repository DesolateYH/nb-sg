import { describe, expect, it } from 'vitest'
import { attackKeyLabel } from '../client/ui/hudLayout'

/**
 * HUD 普攻那一行的键位提示。桌面写「[右键]」，可触屏端没有右键 ——
 * 手机上照写等于教一套按不出来的操作（和 keyHints 里触屏另写一份同一个理由）。
 */

describe('attackKeyLabel', () => {
  it('桌面写右键，冷却时带秒数', () => {
    expect(attackKeyLabel(false, '普攻', 0)).toBe('[右键] 普攻')
    expect(attackKeyLabel(false, '普攻', 1.5)).toBe('[右键] 普攻  1.5s')
  })

  it('触屏写攻按钮，不提右键', () => {
    const s = attackKeyLabel(true, '普攻', 0)
    expect(s).toContain('[攻]')
    expect(s).not.toContain('右键')
    expect(attackKeyLabel(true, '普攻', 2)).toContain('2.0s')
  })

  it('坏冷却读数不印 NaN/Infinity', () => {
    expect(attackKeyLabel(false, '普攻', NaN)).not.toContain('NaN')
    expect(attackKeyLabel(false, '普攻', Infinity)).not.toContain('Infinity')
    expect(attackKeyLabel(false, '普攻', -3)).toBe('[右键] 普攻')
  })
})
