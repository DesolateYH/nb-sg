import { describe, expect, it } from 'vitest'
import { targetLabel } from '../client/ui/hudLayout'

/**
 * HUD 的锁定目标那行。名字来自切磋对手的昵称，玩家可以起成纯空格 ——
 * 那时候照原样拼会显示一个光秃秃的「→ 」，看着像坏了。纯空白按无目标处理。
 */

describe('targetLabel 空白名字', () => {
  it('正常名字带箭头', () => {
    expect(targetLabel('竹叶青')).toBe('→ 竹叶青')
  })

  it('纯空白 / 空串按无目标，不显示光秃秃的箭头', () => {
    expect(targetLabel('   ')).toBe('')
    expect(targetLabel('\t\n')).toBe('')
    expect(targetLabel('')).toBe('')
    expect(targetLabel(null)).toBe('')
  })

  it('两侧空白裁掉，中间名字保留', () => {
    expect(targetLabel('  小猕猴  ')).toBe('→ 小猕猴')
  })
})
