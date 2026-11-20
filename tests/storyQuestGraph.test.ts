import { describe, it, expect } from 'vitest'
import {
  storyPrerequisitesOf, storyUnlocked, storyNextQuests,
  storyChainOrder, storyChapterOrder, storyAllDone,
} from '../shared/storyQuestGraph'
import { STORY_QUESTS } from '../shared/storyQuest'

const IDS = STORY_QUESTS.map((q) => q.id)
const [q1, q2, q3, q4, q5, q6, q7, q8, q9] = IDS

describe('storyQuestGraph 依赖解析', () => {
  it('前置列表只读得到真任务 id，未知/坏输入返回空', () => {
    expect(storyPrerequisitesOf(q2)).toEqual([q1])
    expect(storyPrerequisitesOf(q7)).toEqual([q5, q6])
    expect(storyPrerequisitesOf(q1)).toEqual([])
    expect(storyPrerequisitesOf('toString')).toEqual([])
    expect(storyPrerequisitesOf(null)).toEqual([])
    expect(storyPrerequisitesOf(1 as never)).toEqual([])
  })

  it('解锁判据：全部前置完成才解锁，未知任务永加锁', () => {
    expect(storyUnlocked(q1, [])).toBe(true)
    expect(storyUnlocked(q2, [])).toBe(false)
    expect(storyUnlocked(q2, [q1])).toBe(true)
    expect(storyUnlocked(q7, [q5])).toBe(false)
    expect(storyUnlocked(q7, [q5, q6])).toBe(true)
    expect(storyUnlocked('nope', IDS)).toBe(false)
    expect(storyUnlocked(null as never, IDS)).toBe(false)
  })

  it('可接前沿随完成集合推进，菱形两支都完成才开第三支', () => {
    expect(storyNextQuests([])).toEqual([q1])
    expect(storyNextQuests([q1])).toEqual([q2])
    expect(storyNextQuests([q1, q2])).toEqual([q3])
    expect(storyNextQuests([q1, q2, q3])).toEqual([q4])
    expect(storyNextQuests([q1, q2, q3, q4])).toEqual([q5, q6])
    expect(storyNextQuests([q1, q2, q3, q4, q5])).toEqual([q6])
    expect(storyNextQuests([q1, q2, q3, q4, q5, q6])).toEqual([q7])
    expect(storyNextQuests(IDS)).toEqual([])
  })

  it('坏形状的完成集合按空集合处理', () => {
    expect(storyNextQuests(null as never)).toEqual([q1])
    expect(storyNextQuests('cun-kou-feng-sheng' as never)).toEqual([q1])
    expect(storyNextQuests([null, 1, {}, q1] as never)).toEqual([q2])
  })

  it('全链拓扑序满足每条依赖边，且章节序只含本章任务', () => {
    const order = storyChainOrder()
    expect(order.length).toBe(IDS.length)
    expect(new Set(order).size).toBe(IDS.length)
    const pos = new Map(order.map((id, i) => [id, i]))
    for (const q of STORY_QUESTS) {
      for (const req of q.requires) expect(pos.get(req)!).toBeLessThan(pos.get(q.id)!)
    }
    expect(order.indexOf(q1)).toBeLessThan(order.indexOf(q9))
    expect(storyChapterOrder('xi-gu')).toEqual([q4, q5, q6])
    expect(storyChapterOrder('gu-ji')).toEqual([q7, q8, q9])
    expect(storyChapterOrder('nope')).toEqual([])
    expect(storyChapterOrder(null as never)).toEqual([])
  })

  it('全部完成判据：漏一步都不算全通', () => {
    expect(storyAllDone(IDS)).toBe(true)
    expect(storyAllDone(IDS.slice(0, -1))).toBe(false)
    expect(storyAllDone([])).toBe(false)
    expect(storyAllDone(null as never)).toBe(false)
  })
})
