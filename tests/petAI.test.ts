import { describe, it, expect } from 'vitest'
import { petDecide, type PetAIInput } from '../shared/pet'

function input(over: Partial<PetAIInput> = {}): PetAIInput {
  return {
    x: 0, y: 0, hp: 100, maxHp: 100,
    ownerX: 0, ownerY: 0, enemies: [],
    ...over,
  }
}

/** AI 阈值与选敌规则全 demo 自创：官方没有宠物 AI 资料 */
describe('灵兽出战 AI', () => {
  it('没有敌人时跟随主人，目标点是主人位置', () => {
    expect(petDecide(input({ ownerX: 30, ownerY: 40 }))).toEqual({
      action: 'follow', targetId: null, tx: 30, ty: 40,
    })
  })

  it('敌人在警戒范围内但够不着时接近，锁定最近的一只', () => {
    const d = petDecide(input({
      enemies: [
        { id: 'far', x: 200, y: 0, hp: 50 },
        { id: 'near', x: 120, y: 0, hp: 50 },
      ],
    }))
    expect(d.action).toBe('approach')
    expect(d.targetId).toBe('near')
    expect(d.tx).toBe(120)
  })

  it('敌人进入攻击距离就转为攻击并保留目标 id', () => {
    const d = petDecide(input({ enemies: [{ id: 'mob1', x: 40, y: 0, hp: 50 }] }))
    expect(d).toEqual({ action: 'attack', targetId: 'mob1', tx: 40, ty: 0 })
  })

  it('离主人超过牵绳距离时优先返回，不追远处的敌人', () => {
    const d = petDecide(input({
      x: 260, y: 0, ownerX: 0, ownerY: 0,
      enemies: [{ id: 'mob1', x: 300, y: 0, hp: 50 }],
    }))
    expect(d.action).toBe('follow')
    expect(d.targetId).toBeNull()
    expect(d.tx).toBe(0)
  })

  it('残血时回撤到主人身边，即使旁边有敌人也不进攻击', () => {
    const d = petDecide(input({
      hp: 20, maxHp: 100,
      enemies: [{ id: 'mob1', x: 40, y: 0, hp: 50 }],
    }))
    expect(d.action).toBe('retreat')
    expect(d.targetId).toBeNull()
  })

  it('死怪、非有限坐标与 NaN 上界不会干扰选敌', () => {
    const d = petDecide(input({
      enemies: [
        { id: 'dead', x: 5, y: 0, hp: 0 },
        { id: 'nan', x: Number.NaN, y: 0, hp: 50 },
        { id: 'ok', x: 60, y: 0, hp: 50 },
      ],
    }))
    expect(d.action).toBe('attack')
    expect(d.targetId).toBe('ok')
    expect(petDecide(input({ maxHp: 0, enemies: [{ id: 'x', x: 5, y: 0, hp: 1 }] })).action)
      .toBe('follow')
  })
})
