import { describe, it, expect } from 'vitest'
import { storyChapterBanner } from '../shared/storyChapterBanner'

const FENG_SHENG = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi']

describe('storyChapterBanner 章节完成横幅', () => {
  it('整章完成后给出一行：章节名 · 本章总奖励', () => {
    expect(storyChapterBanner('feng-sheng', FENG_SHENG)).toBe(
      '章节「村口风声」已完成 · 本章共得 200 五铢 · 170 经验',
    )
  })

  it('只完成一部分时不出横幅', () => {
    expect(storyChapterBanner('feng-sheng', FENG_SHENG.slice(0, 2))).toBe('')
  })

  it('未知章节、坏输入返回空串', () => {
    expect(storyChapterBanner('nope', FENG_SHENG)).toBe('')
    expect(storyChapterBanner('constructor', FENG_SHENG)).toBe('')
    expect(storyChapterBanner('feng-sheng', null)).toBe('')
  })
})
