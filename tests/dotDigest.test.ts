import { describe, expect, it } from 'vitest'
import { dotDigestOf } from '../shared/dotDigest'

describe('dotDigest 已学招式的持续伤害速览', () => {
  it('每种持续伤害一行：取已学招式中最强的每秒速率与打满总量，并列出施加它的招式', () => {
    // 饮血剑舞 挂追魂 每跳 20，分光斩影 挂追魂 每跳 38（10 级解锁），取较强的 38
    expect(dotDigestOf('jianshi', 25)).toEqual([
      '追魂 每秒最高 12.67 点，打满最高 114 点（饮血剑舞、分光斩影）',
    ])
  })

  it('只看已学招式：1 级剑侍的追魂只有饮血剑舞一招', () => {
    expect(dotDigestOf('jianshi', 1)).toEqual(['追魂 每秒最高 6.67 点，打满最高 60 点（饮血剑舞）'])
  })

  it('没有持续伤害或未知职业返回空数组', () => {
    expect(dotDigestOf('xianshushi', 40)).toEqual([])
    expect(dotDigestOf('nope' as never, 40)).toEqual([])
  })
})
