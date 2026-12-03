import { describe, expect, it } from 'vitest'
import { statusDigestOf } from '../shared/statusDigest'

describe('statusDigest 已学招式的异常速览', () => {
  it('按异常汇总：每种异常列出最长时长与施加它的已学招式', () => {
    expect(statusDigestOf('jianshi', 25)).toEqual([
      '追魂 最长 9 秒（饮血剑舞、分光斩影）',
      '缚足 最长 3 秒（剑刃噬心、狂雷七星剑）',
    ])
  })

  it('同一异常取最长时长，不取最后一次出现的时长', () => {
    const lines = statusDigestOf('youxia', 90)
    expect(lines).toContain('缚足 最长 3 秒（炙火长箭、万箭穿心）')
  })

  it('只看已学招式：1 级剑侍只有追魂一行', () => {
    expect(statusDigestOf('jianshi', 1)).toEqual(['追魂 最长 9 秒（饮血剑舞）'])
  })

  it('未知职业返回空数组', () => {
    expect(statusDigestOf('nope' as never, 80)).toEqual([])
  })
})
