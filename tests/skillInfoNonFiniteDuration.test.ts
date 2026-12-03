import { describe, it, expect } from 'vitest'
import { describeSpec } from '../client/ui/skillInfo'
import { STATUSES } from '../shared/status'

function idOf(effect: string): string {
  const id = (Object.keys(STATUSES) as (keyof typeof STATUSES)[])
    .find((k) => STATUSES[k].effect === effect)
  if (!id) throw new Error(`状态目录里没有 effect=${effect}`)
  return id
}

function extraWith(id: string, duration: unknown): string {
  const spec = {
    kind: 'targeted', range: 120,
    applies: [{ id, duration, mag: 30 }],
  } as unknown as Parameters<typeof describeSpec>[0]
  return describeSpec(spec).extra.join(' | ')
}

describe('技能说明遇到非有限的持续时间不得打印 NaN / Infinity', () => {
  it.each([NaN, Infinity, -Infinity])('持续时间为 %s 时按 0 秒显示', (bad) => {
    const text = extraWith(idOf('absorb'), bad)
    expect(text).not.toMatch(/NaN|Infinity/)
    expect(text).toContain('持续 0 秒')
  })

  it('合法持续时间照常显示（守门不改正常值）', () => {
    expect(extraWith(idOf('absorb'), 12)).toContain('持续 12 秒')
  })
})
