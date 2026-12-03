import { describe, it, expect } from 'vitest'
import { storyMissingPrereqTitles, storyPrereqHint } from '../shared/storyQuestPrereq'

describe('主线前置提示', () => {
  it('缺的前置按依赖声明顺序列出标题', () => {
    expect(storyMissingPrereqTitles('gu-ji-can-bei', [])).toEqual(['猕猴扰人', '竹笋献粮'])
  })

  it('只列还没完成的前置', () => {
    expect(storyMissingPrereqTitles('gu-ji-can-bei', ['mi-hou-rao-ren'])).toEqual(['竹笋献粮'])
  })

  it('提示一行：需先完成 + 顿号分隔的标题', () => {
    expect(storyPrereqHint('gu-ji-can-bei', ['mi-hou-rao-ren'])).toBe('需先完成：竹笋献粮')
    expect(storyPrereqHint('can-bei-zhi-mi', [])).toBe('需先完成：红貂之尾')
  })

  it('章首、前置全部满足、或任务自己已完成时不提示', () => {
    expect(storyPrereqHint('cun-kou-feng-sheng', [])).toBe('')
    expect(storyPrereqHint('gu-ji-can-bei', ['mi-hou-rao-ren', 'zhu-sun-xian-liang'])).toBe('')
    expect(storyPrereqHint('can-bei-zhi-mi', ['can-bei-zhi-mi'])).toBe('')
  })

  it('未知任务与坏输入返回空，完成集合为脏数据时按没完成处理', () => {
    expect(storyMissingPrereqTitles('nope', [])).toEqual([])
    expect(storyPrereqHint('constructor', [])).toBe('')
    expect(storyMissingPrereqTitles('can-bei-zhi-mi', null)).toEqual(['红貂之尾'])
  })
})
