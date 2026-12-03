import { describe, it, expect } from 'vitest'
import { storyChapterGiftLine } from '../shared/storyChapterGift'

describe('storyChapterGiftLine 章节赠品一行', () => {
  it('本章有赠品道具时列出道具的显示名', () => {
    expect(storyChapterGiftLine('gu-ji')).toBe('本章赠品：回城符')
  })

  it('本章没有赠品、未知章节、坏输入都返回空串', () => {
    expect(storyChapterGiftLine('feng-sheng')).toBe('')
    expect(storyChapterGiftLine('nope')).toBe('')
    expect(storyChapterGiftLine('constructor')).toBe('')
  })
})
