import { describe, it, expect } from 'vitest'
import { storyRepeatTalkLine } from '../shared/storyRepeatTalk'
import { storyDialogueOf } from '../shared/storyQuestView'

const LINES = storyDialogueOf('cun-kou-feng-sheng')

describe('storyRepeatTalkLine 重复搭话时轮换旁白', () => {
  it('第一次搭话是第一句，之后逐句轮换，用完回到开头', () => {
    expect(LINES.length).toBe(2)
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', 0)).toBe(LINES[0])
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', 1)).toBe(LINES[1])
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', 2)).toBe(LINES[0])
  })

  it('负数与非有限次数按第一句，小数向下取整', () => {
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', -4)).toBe(LINES[0])
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', Number.NaN)).toBe(LINES[0])
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', Number.POSITIVE_INFINITY)).toBe(LINES[0])
    expect(storyRepeatTalkLine('cun-kou-feng-sheng', 1.7)).toBe(LINES[1])
  })

  it('未知任务返回空串', () => {
    expect(storyRepeatTalkLine('nope', 0)).toBe('')
    expect(storyRepeatTalkLine('constructor', 3)).toBe('')
  })
})
