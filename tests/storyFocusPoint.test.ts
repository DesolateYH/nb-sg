import { describe, expect, it } from 'vitest'
import { storyFocusPoint, storyWaypointFoot } from '../client/ui/storyFocus'
import { bearingFromVillage } from '../shared/domain/targetSpots'
import { emptyStats } from '../shared/stats'
import { storyChainOrder } from '../shared/storyQuestGraph'
import { storyObjectiveSpots } from '../shared/storyQuestSpots'
import { storyObjectiveWaypoint } from '../shared/storyQuestWaypoint'
import { storyQuestOf } from '../shared/storyQuest'

const ACH = { level: 1, stats: emptyStats(), visited: [] as string[] }
const CH = { items: {} as Record<string, number>, talked: [] as string[] }

describe('storyFocusPoint：主线当前一步是找 NPC / 去驿站时的定位点', () => {
  it('当前一步是 talk / explore 时，返回 storyObjectiveWaypoint 给的那个点', () => {
    const chain = storyChainOrder()
    let hits = 0
    for (let k = 0; k < chain.length; k++) {
      const want = storyObjectiveWaypoint(chain[k])
      if (want !== null) {
        hits += 1
        expect(storyFocusPoint(chain.slice(0, k), ACH, CH)).toEqual(want)
      }
    }
    // 非空断言：链上至少有一步是找人 / 去驿站，否则这条测试等于没测
    expect(hits).toBeGreaterThan(0)
  })

  it('当前一步是杀怪 / 采集时返回 null，那一步由 storyFocusSpots 圈刷新点', () => {
    const chain = storyChainOrder()
    const k = chain.findIndex((id) => storyObjectiveSpots(id) !== null)
    expect(k).toBeGreaterThanOrEqual(0)
    expect(storyFocusPoint(chain.slice(0, k), ACH, CH)).toBeNull()
  })

  it('找人的目标已达成（待领奖）时不再给定位点', () => {
    const chain = storyChainOrder()
    const k = chain.findIndex((id) => storyObjectiveWaypoint(id) !== null
      && storyQuestOf(id)!.objective.type === 'talk')
    expect(k).toBeGreaterThanOrEqual(0)
    const target = storyQuestOf(chain[k])!.objective.target
    expect(storyFocusPoint(chain.slice(0, k), ACH, { items: {}, talked: [target] })).toBeNull()
  })

  it('坏输入不抛错', () => {
    expect(() => storyFocusPoint(undefined, undefined, undefined)).not.toThrow()
  })
})

describe('storyWaypointFoot：地图底部那一行的方位话', () => {
  it('写出目标名与它在中心村的方位和距离', () => {
    const wp = storyObjectiveWaypoint(storyChainOrder().find((id) => storyObjectiveWaypoint(id) !== null)!)!
    const b = bearingFromVillage(wp.x, wp.y)
    const line = storyWaypointFoot(wp)
    expect(line).toContain(wp.name)
    expect(line).toContain(`中心村${b.dir} ${b.dist}`)
  })
})
