import { describe, it, expect } from 'vitest'
import {
  storyBagCounts, storyAutoClaim, storyHudGuide, storyHudProgressText, storyTalkedNearby,
} from '../shared/storyQuestHud'
import { emptyStats } from '../shared/stats'
import { BOARD, MERCHANT } from '../shared/npc'

const achieve = (over: Record<string, unknown> = {}) => ({
  level: 1, stats: emptyStats(), visited: [], ...over,
})
const Q1 = 'cun-kou-feng-sheng'
const Q2 = 'zhu-lin-qing-she'

describe('storyQuestHud HUD 装配纯函数', () => {
  it('背包数量按 itemId 汇总，坏槽位与负数量忽略', () => {
    expect(storyBagCounts([
      { itemId: 'zhusun', count: 5 }, { itemId: 'zhusun', count: 3 },
      { itemId: 'lugen', count: 1 }, { itemId: 'wuzhu', count: -2 },
      null, { count: 4 }, { itemId: 'toString', count: 9 },
    ])).toEqual({ zhusun: 8, lugen: 1 })
    expect(storyBagCounts(null as never)).toEqual({})
    expect(storyBagCounts('bag' as never)).toEqual({})
  })

  it('自动领奖只收当前 ready 的任务，幂等且不改入参', () => {
    const input = { talked: ['huolang'], kills: {}, items: {} }
    const next = storyAutoClaim([], input)
    expect(next).toEqual([Q1])
    expect(storyAutoClaim(next, input)).toEqual([Q1])
    expect(storyAutoClaim(['nope'], input)).toEqual(['nope', Q1])
    const before = ['nope']
    storyAutoClaim(before, input)
    expect(before).toEqual(['nope'])
    expect(storyAutoClaim([], {})).toEqual([])
  })

  it('HUD 引导有主线给主线，无主线给空串（由调用方兜底旧引导）', () => {
    expect(storyHudGuide([], achieve(), {})).toContain('村口风声')
    expect(storyHudGuide([Q1], achieve(), { kills: { zhuyeqing: 3 } })).toContain('3/5')
    expect(storyHudGuide([Q1, Q2, 'xuan-shang-gao-shi', 'xi-gu-nan-yuan',
      'mi-hou-rao-ren', 'zhu-sun-xian-liang', 'gu-ji-can-bei',
      'hong-diao-zhi-wei', 'can-bei-zhi-mi'], achieve(), {})).toBe('')
    expect(storyHudGuide(null as never, null as never, null)).toContain('村口风声')
  })

  it('HUD 进度行含章节/标题/进度，全通给固定收尾句', () => {
    expect(storyHudProgressText([], achieve(), {})).toContain('村口风声')
    expect(storyHudProgressText([], achieve(), {})).toContain('0/1')
    const all = [Q1, Q2, 'xuan-shang-gao-shi', 'xi-gu-nan-yuan',
      'mi-hou-rao-ren', 'zhu-sun-xian-liang', 'gu-ji-can-bei',
      'hong-diao-zhi-wei', 'can-bei-zhi-mi']
    expect(storyHudProgressText(all, achieve(), {})).toContain('全通')
  })
})

describe('storyQuestHud 对话目标通道', () => {
  it('走到 NPC 跟前才记成说过话，坏坐标/坏入参不记录', () => {
    expect(storyTalkedNearby(MERCHANT.x, MERCHANT.y, [])).toEqual(['huolang'])
    expect(storyTalkedNearby(BOARD.x, BOARD.y, ['huolang'])).toEqual(['huolang', 'xuanshangpai'])
    expect(storyTalkedNearby(MERCHANT.x + 500, MERCHANT.y, [])).toEqual([])
    expect(storyTalkedNearby(NaN, 0, [])).toEqual([])
    expect(storyTalkedNearby(MERCHANT.x, MERCHANT.y, 'bad' as never)).toEqual(['huolang'])
    const before = ['huolang']
    storyTalkedNearby(BOARD.x, BOARD.y, before)
    expect(before).toEqual(['huolang'])
  })
})
