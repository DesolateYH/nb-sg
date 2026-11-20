import { describe, it, expect } from 'vitest'
import { storyObjectiveProgress, storyQuestProgress } from '../shared/storyQuestProgress'
import { emptyStats } from '../shared/stats'

const input = (over: Record<string, unknown> = {}) => ({
  level: 1, stats: emptyStats(), visited: [], ...over,
})

describe('storyQuestProgress 目标进度派生', () => {
  it('kill：按 per-mob 计数，缺计数时退化用总击杀，进度封顶在 need', () => {
    const q = 'zhu-lin-qing-she'
    expect(storyQuestProgress(q, input({ kills: { zhuyeqing: 3 } })))
      .toMatchObject({ got: 3, need: 5, done: false })
    expect(storyQuestProgress(q, input({ kills: { zhuyeqing: 99 } })))
      .toMatchObject({ got: 5, need: 5, done: true })
    expect(storyQuestProgress(q, input({ stats: { ...emptyStats(), kills: 10 } })))
      .toMatchObject({ got: 5, done: true })
    expect(storyQuestProgress(q, input({ kills: { xiaomihou: 50 } })))
      .toMatchObject({ got: 0, done: false })
  })

  it('collect：只认背包里的有限整数数量，字符串与负数不算', () => {
    const q = 'zhu-sun-xian-liang'
    expect(storyQuestProgress(q, input({ items: { zhusun: 8 } })))
      .toMatchObject({ got: 8, need: 8, done: true })
    expect(storyQuestProgress(q, input({ items: { zhusun: '8' } })))
      .toMatchObject({ got: 0, done: false })
    expect(storyQuestProgress(q, input({ items: { zhusun: -3 } })))
      .toMatchObject({ got: 0 })
    expect(storyQuestProgress(q, input({ items: { zhusun: 3.9 } })))
      .toMatchObject({ got: 3 })
  })

  it('talk：对话过的 NPC id 精确匹配，重复不累加，子串不算', () => {
    const q = 'cun-kou-feng-sheng'
    expect(storyQuestProgress(q, input({ talked: ['huolang', 'huolang'] })))
      .toMatchObject({ got: 1, need: 1, done: true })
    expect(storyQuestProgress(q, input({ talked: ['huolang2'] })))
      .toMatchObject({ got: 0 })
    expect(storyQuestProgress(q, input({ talked: 'huolang' })))
      .toMatchObject({ got: 0 })
  })

  it('explore：踏勘 id 精确匹配，xigu10 不算 xigu1', () => {
    const q = 'xi-gu-nan-yuan'
    expect(storyQuestProgress(q, input({ visited: ['xigu10', 'xigu1'] })))
      .toMatchObject({ got: 1, need: 1, done: true })
    expect(storyQuestProgress(q, input({ visited: ['xigu10'] })))
      .toMatchObject({ got: 0, done: false })
  })

  it('坏任务与坏输入返回零进度，不抛异常', () => {
    expect(storyQuestProgress('nope', input())).toMatchObject({ got: 0, need: 0, done: false })
    expect(storyQuestProgress(null as never, input())).toMatchObject({ got: 0, need: 0 })
    expect(storyQuestProgress('zhu-lin-qing-she', null as never)).toMatchObject({ got: 0, done: false })
    expect(storyQuestProgress('zhu-lin-qing-she', 'bad' as never)).toMatchObject({ got: 0 })
  })

  it('storyObjectiveProgress 对未定义目标类型返回零', () => {
    const bad = { type: 'teleport', target: 'x', need: 3 }
    expect(storyObjectiveProgress(bad as never, input())).toEqual({ got: 0, need: 0 })
  })

  it('有 per-mob 表但目标怪不在表里时不退化用总击杀', () => {
    expect(storyQuestProgress('zhu-lin-qing-she', input({
      stats: { ...emptyStats(), kills: 50 }, kills: { xiaomihou: 50 },
    }))).toMatchObject({ got: 0, done: false })
  })

  it('kill 目标缺 target 时返回零进度，不吃总击杀', () => {
    expect(storyObjectiveProgress({ type: 'kill', need: 5 } as never, input({
      stats: { ...emptyStats(), kills: 10 },
    }))).toEqual({ got: 0, need: 0 })
  })
})
