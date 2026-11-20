import { describe, expect, it } from 'vitest'
import { levelUpBannerText } from '../client/ui/levelUpBanner'

describe('levelUpBannerText — 升级播报文案', () => {
  it('给出等级与解锁提示', () => {
    const t = levelUpBannerText(5, ['剑荡八荒'])
    expect(t).toContain('Lv.5')
    expect(t).toContain('剑荡八荒')
  })

  it('没有新招时只报等级，不画空后缀', () => {
    const t = levelUpBannerText(2, [])
    expect(t).toBe('升级！ Lv.2')
  })

  it('坏等级 / 坏解锁列表不产出乱码', () => {
    expect(levelUpBannerText(NaN, [])).toBe('')
    expect(levelUpBannerText(3, null as unknown as string[])).toBe('升级！ Lv.3')
    // 0 / 负级不是有效等级（和 nextUnlockOf 的 level<1 拒绝口径一致）
    expect(levelUpBannerText(0, ['剑荡八荒'])).toBe('')
    expect(levelUpBannerText(-1, [])).toBe('')
  })
})
