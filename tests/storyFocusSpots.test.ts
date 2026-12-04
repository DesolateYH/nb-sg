import { describe, expect, it } from 'vitest'
import { storyFocusSpots } from '../client/ui/storyFocus'
import { ITEMS } from '../shared/items'
import { emptyStats } from '../shared/stats'
import { storyChainOrder } from '../shared/storyQuestGraph'
import { storyObjectiveSpots } from '../shared/storyQuestSpots'

const ACH = { level: 1, stats: emptyStats(), visited: [] as string[] }
const CH = { items: {} as Record<string, number>, talked: [] as string[] }

describe('storyFocusSpots：主线当前一步的地图圈', () => {
  it('当前一步是杀怪 / 采集时，圈的就是 storyObjectiveSpots 给的那几处', () => {
    const chain = storyChainOrder()
    let hits = 0
    for (let k = 0; k < chain.length; k++) {
      const claimed = chain.slice(0, k)
      const want = storyObjectiveSpots(chain[k])
      if (want !== null) {
        hits += 1
        expect(storyFocusSpots(claimed, ACH, CH)).toEqual(want)
      }
    }
    // 非空断言：链上至少有一步是杀怪 / 采集，否则这条测试等于没测
    expect(hits).toBeGreaterThan(0)
  })

  it('当前一步是找 NPC / 去驿站（talk / explore）时返回 null，不在地图上圈空圈', () => {
    const chain = storyChainOrder()
    const talkOrExplore = chain.findIndex((id) => storyObjectiveSpots(id) === null)
    expect(talkOrExplore).toBeGreaterThanOrEqual(0)
    expect(storyFocusSpots(chain.slice(0, talkOrExplore), ACH, CH)).toBeNull()
  })

  it('杀怪 / 采集目标已做满（待领奖）时不再圈目标', () => {
    const chain = storyChainOrder()
    const k = chain.findIndex((id) => storyObjectiveSpots(id) !== null)
    expect(k).toBeGreaterThanOrEqual(0)
    const full = {
      ...ACH,
      stats: { kills: 1e6, elites: 1e6, deaths: 0, bounties: 1e6 },
    }
    const items: Record<string, number> = {}
    for (const id of Object.keys(ITEMS)) items[id] = 1e6
    expect(storyFocusSpots(chain.slice(0, k), full, { items, talked: [] })).toBeNull()
  })

  it('主线全部领完后返回 null', () => {
    expect(storyFocusSpots(storyChainOrder(), ACH, CH)).toBeNull()
  })

  it('坏输入不抛错', () => {
    expect(() => storyFocusSpots(undefined, undefined, undefined)).not.toThrow()
    expect(() => storyFocusSpots('not-an-array', 42, null)).not.toThrow()
  })
})
