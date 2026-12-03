import { describe, it, expect } from 'vitest'
import { storyChapterEntryLine } from '../shared/storyChapterEntry'

describe('storyChapterEntryLine 进入新章节提示', () => {
  it('完成一步后解锁了下一章的任务，给出进入新章节的一行', () => {
    expect(storyChapterEntryLine('xuan-shang-gao-shi', ['cun-kou-feng-sheng', 'zhu-lin-qing-she', 'xuan-shang-gao-shi']))
      .toBe('进入新章节「溪谷足迹」')
  })

  it('解锁的仍是本章的任务时不算进入新章节', () => {
    expect(storyChapterEntryLine('cun-kou-feng-sheng', ['cun-kou-feng-sheng'])).toBe('')
  })

  it('什么都没解锁、未知任务、坏输入都返回空串', () => {
    expect(storyChapterEntryLine('mi-hou-rao-ren', ['mi-hou-rao-ren'])).toBe('')
    expect(storyChapterEntryLine('nope', ['nope'])).toBe('')
    expect(storyChapterEntryLine('constructor', null)).toBe('')
  })
})
