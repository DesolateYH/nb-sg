import { describe, expect, it } from 'vitest'
import { codexEntryText, codexRewardLine } from '../client/ui/codexInfo'

describe('图鉴文案 — 变异硬化', () => {
  it('缺名字的坏条目给空串，不拼出 undefined', () => {
    expect(codexEntryText({ rarity: 'common' } as never, true)).toBe('')
  })

  it('坏进度下奖励行的「还差」与「下一档」指向同一个数，不出现两个数对不上', () => {
    const line = codexRewardLine(null)
    const m = /下一档 (\d+) 条还差 (\d+)/.exec(line)
    expect(m).not.toBeNull()
    expect(m![2]).toBe(m![1])
  })
})
