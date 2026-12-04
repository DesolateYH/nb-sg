import { describe, expect, it } from 'vitest'
import type { MoveDef } from '../shared/classes'
import { lifestealTableOf } from '../shared/lifestealTable'

// 变异硬化：钉住三件事——未知状态 id 不查原型链（toString 等）、
// 状态缺省 maxStacks 时上限按 1 算、半满层数向下取整（3 层半满是 1 而不是 2），
// 以及百分比四舍五入（12.5% 显示 13%，不是 12%）。
const fakeMove = (lifesteal: { id: string; base: number; perStack: number }): MoveDef =>
  ({ spec: { lifesteal } } as unknown as MoveDef)

describe('lifestealTable 变异硬化', () => {
  it('吸血状态 id 不是已知状态（原型链键如 toString）时返回空数组', () => {
    expect(lifestealTableOf(fakeMove({ id: 'toString', base: 0.1, perStack: 0.01 }))).toEqual([])
  })

  it('状态未声明 maxStacks 时，上限按 1 层算：0、0、1 层三行', () => {
    expect(lifestealTableOf(fakeMove({ id: 'xiandun', base: 0.1, perStack: 0.05 }))).toEqual([
      '0 层 吸血 10%',
      '0 层 吸血 10%',
      '1 层 吸血 15%',
    ])
  })

  it('三层上限的半满向下取整：0、1、3 层', () => {
    expect(lifestealTableOf(fakeMove({ id: 'zhongshang', base: 0.1, perStack: 0.05 }))).toEqual([
      '0 层 吸血 10%',
      '1 层 吸血 15%',
      '3 层 吸血 25%',
    ])
  })

  it('百分比四舍五入：12.5% 显示为 13%', () => {
    expect(lifestealTableOf(fakeMove({ id: 'zhongshang', base: 0.125, perStack: 0 }))[0]).toBe('0 层 吸血 13%')
  })
})
