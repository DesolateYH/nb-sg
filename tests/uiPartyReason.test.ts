import { describe, expect, it } from 'vitest'
import { duelBlockReason, inviteBlockReason } from '../client/ui/partyReason'

/** 组队页「邀请 / 切磋」按钮禁用原因：空串 = 可以点。 */
describe('inviteBlockReason（邀请）', () => {
  it('队伍没满时可以邀请，空队也可以', () => {
    expect(inviteBlockReason(0, 4)).toBe('')
    expect(inviteBlockReason(3, 4)).toBe('')
  })

  it('队伍满了点名上限', () => {
    expect(inviteBlockReason(4, 4)).toBe('队伍满了（最多 4 人）')
  })

  it('读数不对时给统一原因', () => {
    const bad = '组队读数不对，先别邀'
    expect(inviteBlockReason(NaN, 4)).toBe(bad)
    expect(inviteBlockReason(-1, 4)).toBe(bad)
    expect(inviteBlockReason(2, 0)).toBe(bad)
  })
})

describe('duelBlockReason（切磋）', () => {
  it('没有进行中的切磋时可以邀战', () => {
    expect(duelBlockReason(null)).toBe('')
  })

  it('正在切磋时点名对手', () => {
    expect(duelBlockReason('张三')).toBe('正在和 张三 切磋，先分出胜负')
  })

  it('对手名字是空串时退回通用说法，不留半句话', () => {
    expect(duelBlockReason('')).toBe('你正在切磋中，先分出胜负')
  })
})
