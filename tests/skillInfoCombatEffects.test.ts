import { describe, it, expect } from 'vitest'
import { CLASSES } from '../shared/classes'
import { describeSpec } from '../client/ui/skillInfo'
import type { MoveDef } from '../shared/classes'

function moveOf(name: string): MoveDef {
  for (const cls of Object.values(CLASSES)) {
    const m = [...cls.moves, cls.attack].find((x) => x.name === name)
    if (m) return m
  }
  throw new Error(`没有这一招：${name}`)
}

function extra(name: string): string {
  return describeSpec(moveOf(name).spec).extra.join(' | ')
}

describe('技能说明覆盖新增的战斗效果字段', () => {
  it('追风逐电说明按层数加伤并消耗追魂风箭', () => {
    expect(extra('追风逐电')).toContain('追魂风箭')
    expect(extra('追风逐电')).toContain('消耗')
  })

  it('风驰箭走说明吸血比例随层数提升', () => {
    expect(extra('风驰箭走')).toContain('吸血')
    expect(extra('风驰箭走')).toContain('层数')
  })

  it('星火长羽 / 灵飞尊威说明低血与高血加成的方向和阈值', () => {
    expect(extra('星火长羽')).toContain('低')
    expect(extra('星火长羽')).toContain('30%')
    expect(extra('灵飞尊威')).toContain('高')
    expect(extra('灵飞尊威')).toContain('70%')
  })

  it('铃引秘箓说明击破护盾并追加伤害', () => {
    expect(extra('铃引秘箓')).toContain('盾')
    expect(extra('铃引秘箓')).toContain('追加')
  })

  it('灵蝶翩幻梦说明按盾加伤', () => {
    expect(extra('灵蝶翩幻梦')).toContain('盾')
    expect(extra('灵蝶翩幻梦')).toContain('加伤')
  })

  it('没有新增字段的老招说明逐字不变', () => {
    expect(extra('回风拂柳')).toBe('')
    expect(describeSpec(moveOf('剑荡八荒').spec).extra.join()).toBe('击退 180')
  })
})
