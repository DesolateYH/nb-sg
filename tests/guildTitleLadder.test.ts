import { describe, expect, it } from 'vitest'
import { CONTRIBUTION_TITLE_TIERS } from '../shared/guildMemberTitle'
import { titleLadderLines } from '../shared/guildTitleLadder'

describe('guildTitleLadder 贡献称号阶梯说明', () => {
  it('每一档一行，从低到高排，写明门槛', () => {
    expect(titleLadderLines()).toEqual([
      '新丁：贡献 0 起',
      '干将：贡献 100 起',
      '栋梁：贡献 500 起',
    ])
  })

  it('行数与称号档数一致', () => {
    expect(titleLadderLines()).toHaveLength(CONTRIBUTION_TITLE_TIERS.length)
  })
})
