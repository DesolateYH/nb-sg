import { describe, it, expect } from 'vitest'
import {
  storyInputFromAchieve, storyInputWithChannels, storyGuideCombined,
} from '../shared/storyQuestAdapter'
import { emptyStats } from '../shared/stats'
import { chainHint } from '../shared/questGuide'
import { WAYSTATIONS } from '../shared/waystation'

const achieve = (over: Record<string, unknown> = {}) => ({
  level: 1, stats: emptyStats(), visited: [], ...over,
})
const ALL = [
  'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
  'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
  'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
]

describe('storyQuestAdapter 复用成就/悬赏通道', () => {
  it('从 AchieveInput 派生主线进度输入，字段原样带过去', () => {
    const v = achieve({ level: 12, stats: { ...emptyStats(), kills: 40 }, visited: ['xigu1'] })
    const out = storyInputFromAchieve(v)
    expect(out).toMatchObject({ level: 12, visited: ['xigu1'] })
    expect(out?.stats?.kills).toBe(40)
  })

  it('坏 AchieveInput 返回 null，不造出假进度', () => {
    expect(storyInputFromAchieve(null as never)).toBeNull()
    expect(storyInputFromAchieve('bad' as never)).toBeNull()
    expect(storyInputFromAchieve({ level: NaN, stats: emptyStats() } as never)).toBeNull()
    expect(storyInputFromAchieve({ level: 1, stats: 'bad' } as never)).toBeNull()
    expect(storyInputFromAchieve({ level: 1, stats: emptyStats(), visited: 3 } as never)).toBeNull()
    expect(storyInputFromAchieve({ level: 1, stats: { kills: NaN } } as never)).toBeNull()
  })

  it('叠加内存通道：逐怪/背包/对话；坏通道形状忽略', () => {
    const v = achieve({ level: 2 })
    expect(storyInputWithChannels(v, {
      kills: { zhuyeqing: 3 }, items: { zhusun: 8 }, talked: ['huolang'],
    })).toMatchObject({
      kills: { zhuyeqing: 3 }, items: { zhusun: 8 }, talked: ['huolang'],
    })
    expect(storyInputWithChannels(v, null)).toEqual(storyInputFromAchieve(v))
    expect(storyInputWithChannels(v, {
      kills: 'bad', items: 3, talked: 'huolang',
    } as never)).toEqual(storyInputFromAchieve(v))
    expect(storyInputWithChannels(null as never, { kills: {} })).toBeNull()
  })

  it('组合引导：主线未通用主线，全通后回落到既有 chainHint', () => {
    const fresh = achieve()
    expect(storyGuideCombined([], fresh)).toContain('主线')
    const done = achieve({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: WAYSTATIONS.map((w) => w.id),
    })
    expect(storyGuideCombined(ALL, done)).toBe(chainHint(done))
    expect(storyGuideCombined(ALL, null as never)).toBe(chainHint(null as never))
  })
})
