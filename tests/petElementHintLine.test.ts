import { describe, it, expect } from 'vitest'
import { petElementHintLine } from '../shared/petElementHintLine'

describe('petElementHintLine 五行相克的玩家提示文案', () => {
  it('攻击方克制：写明「克」与攻击方伤害百分比', () => {
    expect(petElementHintLine('shui', 'huo')).toBe('水克火：伤害 120%')
  })

  it('攻击方被克：写明「被」与削弱后的百分比', () => {
    expect(petElementHintLine('huo', 'shui')).toBe('火被水克：伤害 80%')
  })

  it('无相克（冰或同属性）：写明无相克并按 100% 提示', () => {
    expect(petElementHintLine('bing', 'huo')).toBe('冰与火无相克：伤害 100%')
    expect(petElementHintLine('shui', 'shui')).toBe('水与水无相克：伤害 100%')
  })

  it('未知属性或原型链键返回空串', () => {
    expect(petElementHintLine('nope', 'huo')).toBe('')
    expect(petElementHintLine('shui', 'constructor')).toBe('')
  })
})
