import { describe, expect, it } from 'vitest'
import { killFeedLine } from '../client/ui/killFeed'
import type { KillEvent } from '../client/ui/killFeed'

describe('killFeedLine — 击杀播报行', () => {
  it('玩家击杀怪给出「谁 击败 什么」', () => {
    const ev: KillEvent = { killer: '张三', target: '竹叶青', elite: false, byPlayer: true }
    expect(killFeedLine(ev)).toBe('张三 击败 竹叶青')
  })

  it('精英加前缀，怪打玩家换措辞', () => {
    expect(killFeedLine({ killer: '我', target: '红貂', elite: true, byPlayer: true }))
      .toBe('我 击败 守关精英·红貂')
    expect(killFeedLine({ killer: '竹叶青', target: '李四', elite: false, byPlayer: false }))
      .toBe('竹叶青 击杀 李四')
  })

  it('空名字替换成「某」，去掉两侧空白，不画空行', () => {
    expect(killFeedLine({ killer: '  ', target: '怪', elite: false, byPlayer: true }))
      .toBe('某 击败 怪')
    expect(killFeedLine(null as unknown as KillEvent)).toBe('')
  })
})
