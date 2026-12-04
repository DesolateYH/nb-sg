import { describe, expect, it } from 'vitest'
import { storyTodayHeadLine } from '../client/ui/storyChapterInfo'
import { localDayOf } from '../client/ui/travelFoot'
import { storyChainOrder, storyNextQuests } from '../shared/storyQuestGraph'
import { storyTodayLine } from '../shared/storyTodayLine'

const NOW = new Date(2026, 4, 10, 12, 0).getTime()

describe('storyTodayHeadLine：悬赏页「今日建议」一行', () => {
  it('与 storyTodayLine 按本地日序号逐字相同', () => {
    expect(storyTodayHeadLine([], NOW)).toBe(storyTodayLine([], localDayOf(NOW)))
    const claimed = storyChainOrder().slice(0, 2)
    expect(storyTodayHeadLine(claimed, NOW)).toBe(storyTodayLine(claimed, localDayOf(NOW)))
  })

  it('还有可接的主线时写出「今日建议：」开头的一行', () => {
    expect(storyTodayHeadLine([], NOW).startsWith('今日建议：')).toBe(true)
  })

  it('有两条以上可接时，换一天推荐的那条会轮换', () => {
    const chain = storyChainOrder()
    let claimed: string[] | null = null
    for (let k = 0; k <= chain.length; k++) {
      if (storyNextQuests(chain.slice(0, k)).length >= 2) { claimed = chain.slice(0, k); break }
    }
    expect(claimed).not.toBeNull()
    const d0 = NOW
    const d1 = NOW + 86400000
    expect(storyTodayHeadLine(claimed, d0)).toBe(storyTodayLine(claimed!, localDayOf(d0)))
    expect(storyTodayHeadLine(claimed, d0)).not.toBe(storyTodayHeadLine(claimed, d1))
  })

  it('主线全部领完后为空串，不占那一行', () => {
    expect(storyTodayHeadLine(storyChainOrder(), NOW)).toBe('')
  })

  it('非有限时间与坏的已领列表不抛错', () => {
    expect(() => storyTodayHeadLine(undefined, NaN)).not.toThrow()
    expect(storyTodayHeadLine('oops', Infinity)).toBe(storyTodayHeadLine([], 0))
  })
})
