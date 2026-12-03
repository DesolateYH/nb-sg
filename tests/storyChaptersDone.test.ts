import { describe, it, expect } from 'vitest'
import { storyChaptersFinished, storyChaptersLine } from '../shared/storyChaptersDone'

const FENG_SHENG = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi']

describe('主线已通章节', () => {
  it('没有完整通过任何一章时为空，文案写 0/3', () => {
    expect(storyChaptersFinished([])).toEqual([])
    expect(storyChaptersLine([])).toBe('已通 0/3 章')
  })

  it('只做了一章的一部分，不算已通', () => {
    expect(storyChaptersFinished(['cun-kou-feng-sheng'])).toEqual([])
  })

  it('整章完成后按章节顺序列出，文案计数', () => {
    expect(storyChaptersFinished(FENG_SHENG)).toEqual(['feng-sheng'])
    expect(storyChaptersLine(FENG_SHENG)).toBe('已通 1/3 章')
  })

  it('坏输入按空处理', () => {
    expect(storyChaptersFinished(null)).toEqual([])
    expect(storyChaptersFinished('cun-kou-feng-sheng')).toEqual([])
  })
})
