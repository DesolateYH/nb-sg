import { describe, it, expect } from 'vitest'
import { storyChapterRemainLabel } from '../shared/storyQuestPacing'

describe('storyChapterRemainLabel 章节剩余耗时', () => {
  it('整章未做时按全部未完成的步骤合计（20+60+20=100 秒，向上取整为 2 分钟）', () => {
    expect(storyChapterRemainLabel('feng-sheng', [])).toBe('约 2 分钟')
  })

  it('已完成的步骤不计入：剩 80 秒仍是 2 分钟，剩 20 秒写秒', () => {
    expect(storyChapterRemainLabel('feng-sheng', ['cun-kou-feng-sheng'])).toBe('约 2 分钟')
    expect(storyChapterRemainLabel('feng-sheng', ['cun-kou-feng-sheng', 'zhu-lin-qing-she'])).toBe('约 20 秒')
  })

  it('整章完成、未知章节、坏输入都返回空串', () => {
    const all = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi']
    expect(storyChapterRemainLabel('feng-sheng', all)).toBe('')
    expect(storyChapterRemainLabel('nope', [])).toBe('')
    expect(storyChapterRemainLabel('constructor', [])).toBe('')
    expect(storyChapterRemainLabel('feng-sheng', null)).toBe('约 2 分钟')
  })
})
