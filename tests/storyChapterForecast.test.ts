import { describe, it, expect } from 'vitest'
import { storyChapterForecast } from '../shared/storyQuestForecast'

describe('storyChapterForecast 章节奖励预览', () => {
  it('按章内顺序列出每一步，累计奖励逐步相加', () => {
    const rows = storyChapterForecast('feng-sheng')
    expect(rows.map((r) => r.id)).toEqual(['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi'])
    expect(rows[0]).toMatchObject({ wuzhu: 20, exp: 30, cumWuzhu: 20, cumExp: 30 })
    expect(rows[1]).toMatchObject({ wuzhu: 80, exp: 60, cumWuzhu: 100, cumExp: 90 })
    expect(rows[2]).toMatchObject({ cumWuzhu: 200, cumExp: 170 })
  })

  it('未知章节或坏输入返回空数组', () => {
    expect(storyChapterForecast('nope')).toEqual([])
    expect(storyChapterForecast(null)).toEqual([])
    expect(storyChapterForecast('constructor')).toEqual([])
  })

  it('带赠品的步骤把道具 id 留在 item 字段，无赠品的步骤不带该字段', () => {
    const rows = storyChapterForecast('gu-ji')
    expect(rows.at(-1)?.item).toBe('huichengfu')
    expect('item' in rows[0]).toBe(false)
  })
})
