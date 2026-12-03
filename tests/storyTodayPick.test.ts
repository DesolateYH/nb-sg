import { describe, it, expect } from 'vitest'
import { storyTodayPick } from '../shared/storyTodayPick'

const FOUR_DONE = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi', 'xi-gu-nan-yuan']

describe('storyTodayPick 今日主线建议', () => {
  it('只有一个可接任务时，任何一天都推荐它', () => {
    expect(storyTodayPick([], 0)).toBe('cun-kou-feng-sheng')
    expect(storyTodayPick([], 37)).toBe('cun-kou-feng-sheng')
  })

  it('有两个可接任务时按天轮换，负天数也正常轮换', () => {
    // 前置都是 xi-gu-nan-yuan，因此两条同时可接，按书写顺序排在前面的是 mi-hou-rao-ren
    expect(storyTodayPick(FOUR_DONE, 0)).toBe('mi-hou-rao-ren')
    expect(storyTodayPick(FOUR_DONE, 1)).toBe('zhu-sun-xian-liang')
    expect(storyTodayPick(FOUR_DONE, 2)).toBe('mi-hou-rao-ren')
    expect(storyTodayPick(FOUR_DONE, -1)).toBe('zhu-sun-xian-liang')
  })

  it('非有限天数按第 0 天', () => {
    expect(storyTodayPick(FOUR_DONE, Number.NaN)).toBe(storyTodayPick(FOUR_DONE, 0))
    expect(storyTodayPick(FOUR_DONE, Number.POSITIVE_INFINITY)).toBe(storyTodayPick(FOUR_DONE, 0))
  })

  it('全部完成或坏输入时返回 null', () => {
    const all = [
      'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
      'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
      'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
    ]
    expect(storyTodayPick(all, 3)).toBeNull()
    expect(storyTodayPick(null, 3)).toBe('cun-kou-feng-sheng')
  })
})
