import { describe, expect, it } from 'vitest'
import { comboLadderLines } from '../shared/comboLadder'

describe('comboLadder 连击阶梯表', () => {
  it('从 1 连到封顶 5 连，每连的伤害加成逐行列出', () => {
    expect(comboLadderLines()).toEqual([
      '1 连 伤害 +0%',
      '2 连 伤害 +5%',
      '3 连 伤害 +10%',
      '4 连 伤害 +15%',
      '5 连 伤害 +20%',
    ])
  })
})
