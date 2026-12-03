import { describe, expect, it } from 'vitest'
import { comboRuleLines } from '../shared/comboRules'

describe('comboRules 连击规则说明', () => {
  it('窗口、换招、封顶三条规则逐行写出，数字取自 combo.ts 的常量', () => {
    expect(comboRuleLines()).toEqual([
      '连击窗口 3 秒，超时从 1 连重新起手',
      '同一招重复按不计入连击，换招才续连',
      '封顶 5 连，每连 +5%',
    ])
  })
})
