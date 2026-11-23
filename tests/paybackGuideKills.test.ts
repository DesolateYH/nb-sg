import { describe, it, expect } from 'vitest'
import * as pg from '../shared/paybackGuide'

describe('paybackGuide.craftPaybackKills', () => {
  it('computes kills needed to afford a crafted item (cost / yield per kill, ceil)', () => {
    // chitiezhongjian: 材料市价 443 + 现钱 260 = 703；竹叶青每只 15 → ceil(703/15)=47
    expect(pg.craftPaybackKills('chitiezhongjian', 'zhuyeqing')).toBe(47)
  })

  it('returns 0 for bad ids / zero yield', () => {
    expect(pg.craftPaybackKills('tiejian' as never, 'zhuyeqing')).toBe(0) // 非造物
    expect(pg.craftPaybackKills('chitiezhongjian', 'nope' as never)).toBe(0)
  })
})
