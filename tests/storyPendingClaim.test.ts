import { describe, it, expect } from 'vitest'
import { storyPendingClaims, storyPendingClaimLine } from '../shared/storyPendingClaim'

describe('主线待领奖', () => {
  it('目标已完成但奖励未领的步骤，按书写顺序列出', () => {
    expect(
      storyPendingClaims(
        ['zhu-lin-qing-she', 'cun-kou-feng-sheng', 'xuan-shang-gao-shi'],
        ['cun-kou-feng-sheng'],
      ),
    ).toEqual(['zhu-lin-qing-she', 'xuan-shang-gao-shi'])
  })

  it('未知 id、重复 id、非字符串被忽略，坏输入按空处理', () => {
    expect(storyPendingClaims(['nope', 'cun-kou-feng-sheng', 'cun-kou-feng-sheng', 7], [])).toEqual([
      'cun-kou-feng-sheng',
    ])
    expect(storyPendingClaims(null, null)).toEqual([])
  })

  it('提示一行：有几步待领就写几步，没有则为空串', () => {
    expect(storyPendingClaimLine(['zhu-lin-qing-she'], [])).toBe('有 1 步奖励待领')
    expect(storyPendingClaimLine(['zhu-lin-qing-she'], ['zhu-lin-qing-she'])).toBe('')
    expect(storyPendingClaimLine([], [])).toBe('')
  })
})
