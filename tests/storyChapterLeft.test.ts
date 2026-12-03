import { describe, it, expect } from 'vitest'
import { storyChapterLeftLine } from '../shared/storyChapterLeft'

describe('storyChapterLeftLine 本章还差几步', () => {
  it('整章未做时写总步数', () => {
    expect(storyChapterLeftLine('feng-sheng', [])).toBe('本章还差 3 步')
  })

  it('已完成的步骤不计入', () => {
    expect(storyChapterLeftLine('feng-sheng', ['cun-kou-feng-sheng'])).toBe('本章还差 2 步')
  })

  it('整章完成、未知章节、坏输入都为空串', () => {
    const all = ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi']
    expect(storyChapterLeftLine('feng-sheng', all)).toBe('')
    expect(storyChapterLeftLine('nope', [])).toBe('')
    expect(storyChapterLeftLine('constructor', null)).toBe('')
  })
})
