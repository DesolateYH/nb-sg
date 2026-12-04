import { describe, expect, it } from 'vitest'
import { milestoneProgressList, milestoneRatio, type GuildMilestoneInput } from '../shared/guildMilestone'

const input = (over: Partial<GuildMilestoneInput>): GuildMilestoneInput =>
  ({ level: 0, funds: 0, members: [], tasksDone: 0, ...over }) as GuildMilestoneInput

const row = (rows: ReturnType<typeof milestoneProgressList>, id: string) => rows.find((r) => r.id === id)

describe('guildMilestone 变异硬化', () => {
  it('进度比例：得 1 分、需 2 分时为一半；需求为 1 时按实得计', () => {
    expect(milestoneRatio(1, 2)).toBe(0.5)
    expect(milestoneRatio(0.5, 1)).toBe(0.5)
  })

  it('立帮里程碑只看等级是否达到 1 级，1 级即记为已立帮', () => {
    expect(row(milestoneProgressList(input({ level: 1 })), 'founded')).toMatchObject({ got: 1, done: true })
  })

  it('三十众里程碑的门槛是 30 人，不能变成 31', () => {
    expect(row(milestoneProgressList(input({})), 'members30')).toMatchObject({ need: 30 })
  })

  it('成员计数跳过 null、非对象与空 id，只数有效成员', () => {
    const members = [null, 'x', { id: '' }, { id: 'a' }] as unknown as GuildMilestoneInput['members']
    expect(row(milestoneProgressList(input({ members })), 'members30')).toMatchObject({ got: 1 })
  })
})
