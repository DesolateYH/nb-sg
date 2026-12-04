import { describe, expect, it } from 'vitest'
import { executeDamage, isExecutable } from '../shared/execute'

describe('execute 变异硬化', () => {
  it('0 血的目标可以被斩杀（血量 0 不是坏值）', () => {
    expect(isExecutable(0, 100)).toBe(true)
  })

  it('血量 0.5 点按比例判定，不因小于 1 被当成坏值', () => {
    expect(isExecutable(0.5, 100)).toBe(true)
  })

  it('血上限恰为 1 时仍按比例判定', () => {
    expect(isExecutable(0, 1)).toBe(true)
  })

  it('血上限为负或无穷的目标不可斩杀', () => {
    expect(isExecutable(1, -5)).toBe(false)
    expect(isExecutable(0, Number.POSITIVE_INFINITY)).toBe(false)
  })

  it('阈值为 NaN 时不可斩杀，不因阈值坏而放行', () => {
    expect(isExecutable(0, 100, Number.NaN)).toBe(false)
  })

  it('0 血目标的斩杀伤害 = 缺血的 30% 与血上限的较小值：0 基础伤害时为 30', () => {
    expect(executeDamage(0, 0, 100)).toBe(30)
  })

  it('基础伤害 0.5 仍参与斩杀结算，向下取整为 0 后由斩杀加成给出 30', () => {
    expect(executeDamage(0.5, 0, 100)).toBe(30)
  })

  it('非法基础伤害（NaN、负数）归零，不因未斩杀而原样漏出', () => {
    expect(executeDamage(Number.NaN, 100, 100)).toBe(0)
    expect(executeDamage(-5, 100, 100)).toBe(0)
  })

  it('未斩杀时基础伤害向下取整：2.5 → 2', () => {
    expect(executeDamage(2.5, 100, 100)).toBe(2)
  })

  it('斩杀加成向下取整并取较小值：基础 1、缺血 99 → 加成 29，总伤害 30 而不是 100', () => {
    expect(executeDamage(1, 1, 100)).toBe(30)
  })

  it('总伤害恰为 1 时仍然生效', () => {
    expect(executeDamage(1, 0, 1)).toBe(1)
  })

  it('斩杀结算溢出为无穷时归零，而不是写出无穷', () => {
    expect(executeDamage(Number.MAX_VALUE, 0, Number.MAX_VALUE)).toBe(0)
  })
})
