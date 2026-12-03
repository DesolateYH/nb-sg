import { describe, it, expect } from 'vitest'
import { statusRows } from '../client/ui/statusInfo'
import { STATUSES } from '../shared/status'
import type { StatusNet } from '../shared/protocol'

function idOf(effect: string): StatusNet['id'] {
  const id = (Object.keys(STATUSES) as (keyof typeof STATUSES)[])
    .find((k) => STATUSES[k].effect === effect)
  if (!id) throw new Error(`状态目录里没有 effect=${effect}`)
  return id as StatusNet['id']
}

const withStacks = (id: StatusNet['id'], stacks: number): StatusNet => (
  { id, remain: 3, mag: 0.5, stacks, acc: 0 } as StatusNet
)

describe('statusRows 的层数不得印出 NaN / Infinity', () => {
  it.each([NaN, Infinity, -Infinity])('受治疗层数为 %s 时按 0 层显示', (bad) => {
    const [row] = statusRows([withStacks(idOf('healTakenMul'), bad)])
    expect(row!.desc).not.toMatch(/NaN|Infinity/)
    expect(row!.desc).toContain('（0 层）')
  })

  it('造成伤害层数为 NaN 时按 0 层显示', () => {
    const [row] = statusRows([withStacks(idOf('dmgDealtMul'), NaN)])
    expect(row!.desc).not.toMatch(/NaN|Infinity/)
    expect(row!.desc).toContain('（0 层）')
  })

  it('合法层数照常显示（守门不改正常值）', () => {
    const [row] = statusRows([withStacks(idOf('healTakenMul'), 3)])
    expect(row!.desc).toContain('（3 层）')
  })
})
