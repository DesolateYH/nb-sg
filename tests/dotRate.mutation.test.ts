import { describe, expect, it } from 'vitest'
import { type MoveDef } from '../shared/classes'
import { dotRatePerSecOf } from '../shared/dotRate'

const move = (applies: unknown[]): MoveDef => ({ spec: { applies } }) as unknown as MoveDef

describe('dotRate 变异硬化', () => {
  it('跳过 null 与未知 id 的 apply，不抛错，其余照常计算（追魂 6 点 / 3 秒 = 2）', () => {
    expect(dotRatePerSecOf(move([null, { id: 'nope', mag: 9, duration: 9 }, { id: 'zhuihun', mag: 6, duration: 9 }]))).toBe(2)
  })

  it('回复类状态即使带有间隔也不计入持续伤害速率', () => {
    expect(dotRatePerSecOf(move([{ id: 'zaisheng', mag: 6, duration: 9 }]))).toBe(0)
  })

  it('幅度为 NaN 的持续伤害按 0 计，速率不变成 NaN', () => {
    expect(dotRatePerSecOf(move([{ id: 'zhuihun', mag: Number.NaN, duration: 9 }]))).toBe(0)
  })
})
