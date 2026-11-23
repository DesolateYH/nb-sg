import { describe, expect, it } from 'vitest'
import { overhealResult, OVERHEAL_CAP } from '../shared/overheal'

describe('过量治疗转护盾（demo 自创）', () => {
  it('没溢出时全部回血、不产盾', () => {
    expect(overhealResult(30, 50, 100)).toEqual({ healed: 30, shield: 0 })
    expect(overhealResult(10, 90, 100)).toEqual({ healed: 10, shield: 0 })
  })

  it('溢出部分按比例转盾，向下取整', () => {
    expect(overhealResult(40, 90, 100)).toEqual({ healed: 10, shield: 15 })
    expect(overhealResult(39, 90, 100)).toEqual({ healed: 10, shield: 14 })
  })

  it('盾量封顶', () => {
    expect(overhealResult(1000, 99, 100).shield).toBe(OVERHEAL_CAP)
  })

  it('脏输入不产 NaN / 负回血', () => {
    expect(overhealResult(Number.NaN, 50, 100)).toEqual({ healed: 0, shield: 0 })
    expect(overhealResult(-5, 50, 100)).toEqual({ healed: 0, shield: 0 })
    expect(overhealResult(30, Number.NaN, 100)).toEqual({ healed: 0, shield: 0 })
    expect(overhealResult(30, 50, 0)).toEqual({ healed: 0, shield: 0 })
  })
})
