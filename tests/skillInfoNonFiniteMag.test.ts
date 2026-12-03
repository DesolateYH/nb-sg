import { describe, it, expect } from 'vitest'
import { describeSpec } from '../client/ui/skillInfo'
import { STATUSES } from '../shared/status'

function statusIdOf(effect: string): string {
  const id = (Object.keys(STATUSES) as (keyof typeof STATUSES)[])
    .find((k) => STATUSES[k].effect === effect)
  if (!id) throw new Error(`状态目录里没有 effect=${effect}`)
  return id
}

function extraWith(id: string, mag: unknown): string {
  const spec = {
    kind: 'targeted', range: 120,
    applies: [{ id, duration: 3, mag }],
  } as unknown as Parameters<typeof describeSpec>[0]
  return describeSpec(spec).extra.join(' | ')
}

describe('技能说明遇到非有限的 mag 不得打印 NaN / Infinity', () => {
  it.each([NaN, Infinity, -Infinity])('可吸收量为 %s 时退化为 0', (bad) => {
    const text = extraWith(statusIdOf('absorb'), bad)
    expect(text).not.toMatch(/NaN|Infinity/)
    expect(text).toContain('可吸收 0 点伤害')
  })

  it('反弹比例为 NaN 时退化为 0%', () => {
    const text = extraWith(statusIdOf('reflect'), NaN)
    expect(text).not.toMatch(/NaN|Infinity/)
    expect(text).toContain('反弹所受伤害的 0%')
  })

  it('有限的 mag 照常显示（守门不改合法值）', () => {
    expect(extraWith(statusIdOf('absorb'), 30)).toContain('可吸收 30 点伤害')
  })

  it('非数字的 mag（字符串）保持 HEAD 的原样输出，不被改写成 0', () => {
    expect(extraWith(statusIdOf('absorb'), '30')).toContain('可吸收 30 点伤害')
  })
})
