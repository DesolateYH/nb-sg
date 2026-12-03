import { describe, it, expect } from 'vitest'
import { storyNewlyUnlocked, storyUnlockNoticeLines } from '../shared/storyQuestUnlock'

describe('主线解锁通知', () => {
  it('完成一步后，只返回因它而新解锁的后续任务', () => {
    expect(storyNewlyUnlocked('cun-kou-feng-sheng', ['cun-kou-feng-sheng'])).toEqual(['zhu-lin-qing-she'])
  })

  it('需要两个前置的任务，只完成一个时不算解锁', () => {
    expect(storyNewlyUnlocked('mi-hou-rao-ren', ['mi-hou-rao-ren'])).toEqual([])
    expect(
      storyNewlyUnlocked('zhu-sun-xian-liang', ['mi-hou-rao-ren', 'zhu-sun-xian-liang']),
    ).toEqual(['gu-ji-can-bei'])
  })

  it('刚完成的任务不在完成集合里时不解锁任何东西', () => {
    expect(storyNewlyUnlocked('cun-kou-feng-sheng', [])).toEqual([])
  })

  it('未知任务与坏输入返回空数组', () => {
    expect(storyNewlyUnlocked('nope', ['nope'])).toEqual([])
    expect(storyNewlyUnlocked('constructor', null)).toEqual([])
  })

  it('通知行：每个新解锁的任务一行，标题在前', () => {
    expect(storyUnlockNoticeLines('cun-kou-feng-sheng', ['cun-kou-feng-sheng'])).toEqual([
      '可接新任务：竹林青蛇',
    ])
    expect(storyUnlockNoticeLines('cun-kou-feng-sheng', [])).toEqual([])
  })
})
