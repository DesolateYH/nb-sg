import { describe, it, expect } from 'vitest'
import { storyRecap } from '../shared/storyRecap'

describe('storyRecap 前情提要', () => {
  it('只列已完成的步骤，按主线故事顺序，每步带章节名与接任务时的第一句旁白', () => {
    const r = storyRecap(['zhu-lin-qing-she', 'cun-kou-feng-sheng'])
    expect(r.map((e) => e.id)).toEqual(['cun-kou-feng-sheng', 'zhu-lin-qing-she'])
    expect(r[0]).toEqual({
      id: 'cun-kou-feng-sheng',
      chapter: '村口风声',
      title: '村口风声',
      line: '邴老四把摊子往村口挪了半步，压着嗓子说：',
    })
  })

  it('没有完成任何步骤时为空数组', () => {
    expect(storyRecap([])).toEqual([])
  })

  it('未知 id、重复 id、非字符串与坏输入都被忽略', () => {
    const r = storyRecap(['nope', 'cun-kou-feng-sheng', 'cun-kou-feng-sheng', 3, null])
    expect(r.map((e) => e.id)).toEqual(['cun-kou-feng-sheng'])
    expect(storyRecap(undefined)).toEqual([])
  })
})
