import { describe, it, expect } from 'vitest'
import {
  PET_MAX_LEVEL, newPetInstance, setPetActive, gainPetExp,
  petMaxHp, petStageOf, petFormOf, petExpToNext, type PetInstance,
} from '../shared/pet'

function make(id: unknown = 'kun', level = 1): PetInstance {
  const p = newPetInstance('owner1', id, level)
  if (!p) throw new Error('expected a pet instance')
  return p
}

/** 宠物实例状态机完全 demo 自创；只操作纯数据，不挂 PlayerState（那是协议改动） */
describe('灵兽实例状态机', () => {
  it('新建实例默认休息、满血、等级夹到 [1, PET_MAX_LEVEL]', () => {
    const p = make('kun')
    expect(p.ownerId).toBe('owner1')
    expect(p.id).toBe('kun')
    expect(p.nick).toBe('灵鲲')
    expect(p.level).toBe(1)
    expect(p.exp).toBe(0)
    expect(p.active).toBe(false)
    expect(p.hp).toBe(petMaxHp(p))
    expect(make('kun', 999).level).toBe(PET_MAX_LEVEL)
    expect(make('kun', -3).level).toBe(1)
    expect(newPetInstance('o', 'no-such-pet')).toBeNull()
  })

  it('出战/休息切换返回新对象，不改动原实例', () => {
    const p = make()
    const out = setPetActive(p, true)
    expect(out.active).toBe(true)
    expect(p.active).toBe(false)
    expect(out).not.toBe(p)
    expect(setPetActive(out, false).active).toBe(false)
  })

  it('经验满一级就升级，血上限随属性上调，溢出经验不清零', () => {
    const p = make('kun', 1)
    const beforeMax = petMaxHp(p)
    const need = petExpToNext(p)
    const grown = gainPetExp(p, need + 7)
    expect(grown.level).toBe(2)
    expect(grown.exp).toBe(7)
    expect(petMaxHp(grown)).toBeGreaterThan(beforeMax)
    expect(grown.hp).toBeGreaterThan(p.hp)
    expect(p.level).toBe(1)
  })

  it('非法经验原样返回同一个对象，经验足够多时等级封顶且经验清零', () => {
    const p = make()
    expect(gainPetExp(p, 0)).toBe(p)
    expect(gainPetExp(p, -5)).toBe(p)
    expect(gainPetExp(p, Number.NaN)).toBe(p)
    expect(gainPetExp(p, Number.POSITIVE_INFINITY)).toBe(p)
    const capped = gainPetExp(p, 1e7)
    expect(capped.level).toBe(PET_MAX_LEVEL)
    expect(capped.exp).toBe(0)
  })

  it('升级跨过进化门槛时形态与阶段同步推进', () => {
    const p = make('lingdie', 11)
    expect(petFormOf(p)).toBe('lingdie')
    expect(petStageOf(p)).toBe(1)
    const grown = gainPetExp(p, petExpToNext(p))
    expect(grown.level).toBe(12)
    expect(petFormOf(grown)).toBe('xueling')
    expect(petStageOf(grown)).toBe(2)
  })
})
