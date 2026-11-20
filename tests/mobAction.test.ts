import { describe, it, expect } from 'vitest'
import { mobActionOf } from '../client/render/mobStage'
import type { AnimName } from '../shared/types'

/**
 * 怪的动作状态选择。**优先级**必须集中在一处：死亡 > 重击起手 > 出招 > 跑 > 待机。
 * 快照里 anim 是权威给的，但 windup 是另一条独立字段；两处各判各的会出现
 * 「地上圈在收、怪却还在跑」这种自相矛盾的画面。
 */
function net(anim: AnimName, over: { dead?: boolean; windup?: number } = {}) {
  return { anim, dead: over.dead ?? false, windup: over.windup ?? 0 }
}

describe('mobActionOf —— 怪动作状态选择', () => {
  it('四种常见动作原样透传，保持既有表现', () => {
    expect(mobActionOf(net('idle'))).toBe('idle')
    expect(mobActionOf(net('run'))).toBe('run')
    expect(mobActionOf(net('attack'))).toBe('attack')
    expect(mobActionOf(net('cast'))).toBe('cast')
  })

  it('死亡压过一切，包括起手', () => {
    expect(mobActionOf(net('run', { dead: true, windup: 1 }))).toBe('dead')
    expect(mobActionOf(net('cast', { dead: true }))).toBe('dead')
  })

  it('起手压过 anim：地上圈在收时怪必须在蓄力', () => {
    expect(mobActionOf(net('run', { windup: 0.5 }))).toBe('cast')
    expect(mobActionOf(net('idle', { windup: 0.01 }))).toBe('cast')
    expect(mobActionOf(net('attack', { windup: 0.5 }))).toBe('cast')
  })

  it('windup 非正 / 非有限不起手；脏 anim 退化待机', () => {
    expect(mobActionOf(net('run', { windup: 0 }))).toBe('run')
    expect(mobActionOf(net('run', { windup: -1 }))).toBe('run')
    expect(mobActionOf(net('run', { windup: NaN }))).toBe('run')
    expect(mobActionOf(net('run', { windup: Infinity }))).toBe('run')
    expect(mobActionOf(net('jump'))).toBe('idle')
    expect(mobActionOf(net('nope' as AnimName))).toBe('idle')
  })
})
