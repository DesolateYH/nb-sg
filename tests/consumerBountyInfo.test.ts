import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bountyBestLine } from '../client/ui/bountyInfo'
import { bountyOf } from '../shared/bounty'
import { bountyRewardRank } from '../shared/questView'

/** 审计接线：悬赏页页首的「最划算」必须真由 shared/questView 排名派生。 */
describe('bountyBestLine：悬赏页页首的纯数据桥', () => {
  it('等级够时写出单位收益最高的那张悬赏', () => {
    const line = bountyBestLine(30)
    const best = bountyRewardRank().find((r) => {
      const def = bountyOf(r.id)
      return !!def && def.level <= 30
    })
    expect(best).toBeDefined()
    expect(line).toContain(bountyOf(best!.id)!.title)
    expect(line).toContain(best!.score.toFixed(1))
  })

  it('分数单位用源里已有的「单位收益分」，不再写「分/份」', () => {
    const line = bountyBestLine(30)
    expect(line).toContain('单位收益分')
    expect(line).not.toContain('分/份')
  })

  it('等级不够或坏等级时不画', () => {
    expect(bountyBestLine(0)).toBe('')
    expect(bountyBestLine(NaN)).toBe('')
  })

  it('Menu 悬赏页确实调用了这条桥', () => {
    const src = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
    expect(src).toContain('bountyBestLine(v.level)')
  })
})
