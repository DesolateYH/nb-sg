import { describe, it, expect } from 'vitest'
import * as cg from '../shared/craftGuide'

describe('craftGuide.craftUpgradeText', () => {
  it('compares a crafted item to the best store item in the same part', () => {
    // 赤铁重剑 +14 武力；商店最好的兵器精铁长刀 +9 武力 → 多 5
    expect(cg.craftUpgradeText('chitiezhongjian')).toContain('武力')
    expect(cg.craftUpgradeText('chitiezhongjian')).toContain('+5')
    // 残玉浮杖 +14 智力 vs 玄玉杖 +9 智力 → 多 5
    expect(cg.craftUpgradeText('canyufuzhang')).toContain('+5')
  })

  it('returns empty string for non-crafted / unknown ids', () => {
    expect(cg.craftUpgradeText('tiejian')).toBe('')
    expect(cg.craftUpgradeText('toString' as never)).toBe('')
    expect(cg.craftUpgradeText(undefined as never)).toBe('')
  })
})
