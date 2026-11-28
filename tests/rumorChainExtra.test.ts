import { describe, it, expect } from 'vitest'
import {
  CHAINS, chainStep, chainReply, chainProgress, chainLine, chainTopics,
} from '../shared/rumor/rumorChainExtra'

describe('传闻链补遗', () => {
  it('每条传闻链有两步问答', () => {
    for (const id of Object.keys(CHAINS)) {
      expect(CHAINS[id].length).toBe(2)
      for (const s of CHAINS[id]) {
        expect(s.question.length).toBeGreaterThan(0)
        expect(s.reply.length).toBeGreaterThan(0)
      }
    }
  })

  it('chainStep 守索引，越界给 null', () => {
    const id = Object.keys(CHAINS)[0]
    expect(chainStep(id, 0)).toEqual(CHAINS[id][0])
    for (const bad of [-1, 2, 1.5, NaN, Infinity] as any[]) {
      expect(chainStep(id, bad)).toBeNull()
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(chainStep(bad, 0)).toBeNull()
      expect(chainReply(bad, 0)).toBe('')
      expect(chainProgress(bad, [])).toBe(0)
      expect(chainLine(bad, 0)).toBe('')
    }
  })

  it('chainReply 按序取答复', () => {
    const id = Object.keys(CHAINS)[0]
    expect(chainReply(id, 1)).toBe(CHAINS[id][1].reply)
    expect(chainReply(id, 2)).toBe('')
  })

  it('chainProgress 统计已问步数并封顶', () => {
    const id = Object.keys(CHAINS)[0]
    expect(chainProgress(id, [true, true, true])).toBe(2)
    expect(chainProgress(id, [true])).toBe(1)
    expect(chainProgress(id, [])).toBe(0)
  })

  it('chainTopics / chainLine 守门', () => {
    const ids = chainTopics()
    expect(ids.length).toBe(Object.keys(CHAINS).length)
    expect(chainLine(ids[0], 0)).toContain(CHAINS[ids[0]][0].question)
  })
})
