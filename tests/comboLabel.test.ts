import { describe, expect, it } from 'vitest'
import { emptyCombo } from '../shared/combo'
import { comboStatusLine, nextComboGoal } from '../shared/comboLabel'

describe('comboLabel 连击读数', () => {
  it('未起手显示未起手；连击中显示连数、加成与窗口剩余秒数', () => {
    expect(comboStatusLine(emptyCombo(), 5)).toBe('未起手')
    expect(comboStatusLine({ count: 3, lastAt: 10, lastSlot: 1 }, 11)).toBe('连击 3，伤害 +10%，窗口剩 2.0 秒')
    expect(comboStatusLine({ count: 9, lastAt: 10, lastSlot: 1 }, 10)).toBe('连击 5，伤害 +20%，窗口剩 3.0 秒')
  })

  it('超出 3 秒窗口显示连击已断，剩余秒数不为负', () => {
    expect(comboStatusLine({ count: 3, lastAt: 10, lastSlot: 1 }, 14)).toBe('连击已断')
    expect(comboStatusLine({ count: 2, lastAt: 10, lastSlot: 1 }, 10)).toBe('连击 2，伤害 +5%，窗口剩 3.0 秒')
  })

  it('下一连目标说明再换一招能拿到的加成，满连击后不再提示', () => {
    expect(nextComboGoal(3)).toBe('再连 1 招达到 4 连，伤害 +15%')
    expect(nextComboGoal(0)).toBe('换招起手，第 2 连起每连 +5%')
    expect(nextComboGoal(5)).toBe('已满连击')
  })
})
