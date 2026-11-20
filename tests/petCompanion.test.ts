import { describe, it, expect } from 'vitest'
import {
  newPetCompanion, stepPetCompanions, petCompanionIdle,
  type PetCompanion, type PetInstance,
} from '../shared/pet'
import { newPetInstance } from '../shared/pet'

function pet(): PetInstance {
  const p = newPetInstance('o1', 'kun', 5)
  if (!p) throw new Error('expected pet')
  return p
}

/** 随行 companion 的步进是纯数据函数；接进快照/协议属 tier 4，写进 DEFERRED */
describe('灵兽随行 companion', () => {
  it('新建 companion 带主人与形态，坐标非有限时退回主人身边', () => {
    const c = newPetCompanion(pet(), 100, 200)
    expect(c.ownerId).toBe('o1')
    expect(c.petId).toBe('kun')
    expect(c.x).toBe(100)
    expect(c.y).toBe(200)
    expect(c.stage).toBe(1)
    expect(newPetCompanion(pet(), Number.NaN, 5).x).toBe(0)
  })

  it('按 dt × 速度朝主人移动，且不会冲过头', () => {
    const c = newPetCompanion(pet(), 100, 0)
    const [moved] = stepPetCompanions([c], { o1: { x: 0, y: 0 } }, 0.5)
    expect(moved.x).toBe(0)
    expect(moved.y).toBe(0)
    const [partial] = stepPetCompanions([c], { o1: { x: 0, y: 0 } }, 0.1)
    expect(partial.x).toBe(80)
    expect(partial.y).toBe(0)
  })

  it('已经贴身、主人不存在或 dt 非法时原地不动', () => {
    const near = newPetCompanion(pet(), 10, 0)
    expect(stepPetCompanions([near], { o1: { x: 0, y: 0 } }, 1)[0].x).toBe(10)
    expect(stepPetCompanions([near], {}, 1)[0].x).toBe(10)
    expect(stepPetCompanions([near], { o1: { x: 0, y: 0 } }, Number.NaN)[0].x).toBe(10)
    expect(stepPetCompanions([near], { o1: { x: 0, y: 0 } }, -1)[0].x).toBe(10)
  })

  it('多只 companion 各跟各的主人，原数组与原对象都不被改动', () => {
    const a = newPetCompanion(pet(), 100, 0)
    const b = { ...a, id: 'c2', ownerId: 'o2', x: -100 }
    const list: PetCompanion[] = [a, b]
    const snapshot = JSON.stringify(list)
    const out = stepPetCompanions(list, {
      o1: { x: 0, y: 0 }, o2: { x: 0, y: 0 },
    }, 0.1)
    expect(out[0].x).toBe(80)
    expect(out[1].x).toBe(-80)
    expect(JSON.stringify(list)).toBe(snapshot)
    expect(out).not.toBe(list)
    expect(out[0]).not.toBe(a)
  })

  it('petCompanionIdle 判定贴身状态，供上层决定要不要重算路径', () => {
    expect(petCompanionIdle(newPetCompanion(pet(), 5, 0), { x: 0, y: 0 })).toBe(true)
    expect(petCompanionIdle(newPetCompanion(pet(), 100, 0), { x: 0, y: 0 })).toBe(false)
    expect(petCompanionIdle(newPetCompanion(pet(), 0, 0), null)).toBe(false)
  })
})
