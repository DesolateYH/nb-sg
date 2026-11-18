import { describe, it, expect } from 'vitest'
import { BOUNTIES, bountyRewardText } from '../shared/bounty'

describe('bountyRewardText', () => {
  it('把赏钱和经验写在一句里，供悬赏木牌的列表逐张对比', () => {
    expect(bountyRewardText(BOUNTIES.zhuyeqing)).toBe('90 五铢 · 60 经验')
    expect(bountyRewardText(BOUNTIES.chitiekuang)).toBe('340 五铢 · 280 经验')
  })

  it('打怪与采集两类都覆盖，文案结构一致', () => {
    for (const def of Object.values(BOUNTIES)) {
      expect(bountyRewardText(def)).toMatch(/^\d+ 五铢 · \d+ 经验$/)
    }
  })

  it('坏 def 返回空串，不抛错', () => {
    expect(bountyRewardText(null as never)).toBe('')
    expect(bountyRewardText({} as never)).toBe('')
  })
})
