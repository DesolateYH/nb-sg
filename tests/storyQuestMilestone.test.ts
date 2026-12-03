import { describe, it, expect } from 'vitest'
import { storyMilestones, STORY_MILESTONE_TIERS } from '../shared/storyQuestMilestone'

describe('storyMilestones 主线进度里程碑', () => {
  it('档位固定为 25/50/75/100 百分比', () => {
    expect([...STORY_MILESTONE_TIERS]).toEqual([25, 50, 75, 100])
  })

  it('一个都没完成：百分比 0，没有达到的档，下一档是 25', () => {
    expect(storyMilestones([])).toEqual({ done: 0, total: 9, percent: 0, reached: [], next: 25 })
  })

  it('完成 3/9 约 33%，只达到 25 档，下一档 50', () => {
    const m = storyMilestones(['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi'])
    expect(m).toMatchObject({ done: 3, percent: 33, reached: [25], next: 50 })
  })

  it('全部完成：四档都达到，没有下一档', () => {
    const all = [
      'cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi',
      'xi-gu-nan-yuan', 'mi-hou-rao-ren', 'zhu-sun-xian-liang',
      'gu-ji-can-bei', 'hong-diao-zhi-wei', 'can-bei-zhi-mi',
    ]
    expect(storyMilestones(all)).toEqual({ done: 9, total: 9, percent: 100, reached: [25, 50, 75, 100], next: null })
  })

  it('重复 id 只算一次，未知 id 与非字符串忽略，坏输入当作没完成', () => {
    expect(storyMilestones(['cun-kou-feng-sheng', 'cun-kou-feng-sheng', 'nope', 7]).done).toBe(1)
    expect(storyMilestones(null).done).toBe(0)
    expect(storyMilestones('zhu-lin-qing-she' as unknown as string[]).done).toBe(0)
  })
})
