import { describe, it, expect } from 'vitest'
import { skillBarSlots } from '../client/render/skillBar'
import { CLASSES } from '../shared/classes'

const zeros = (n: number): number[] => Array.from({ length: n }, () => 0)

describe('skillBarSlots', () => {
  it('格子数 = 该职业招式总数，未解锁的也占位', () => {
    expect(skillBarSlots('jianshi', 1, zeros(7), 0, -1)).toHaveLength(7)
    expect(skillBarSlots('huanling', 1, zeros(3), 0, -1)).toHaveLength(3)
  })

  it('键号从 1 开始', () => {
    const v = skillBarSlots('jianshi', 25, zeros(7), 0, -1)
    expect(v.map((s) => s.key)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
  })

  it('等级不够的格子 locked 且带解锁等级', () => {
    const v = skillBarSlots('jianshi', 1, zeros(7), 0, -1)
    expect(v[0].locked).toBe(false)
    expect(v[1].locked).toBe(false)   // 剑侍两个 1 级招
    expect(v[2].locked).toBe(true)
    expect(v[2].unlockLevel).toBe(5)
  })

  it('唤灵 1 级全部锁着 —— 它的第一招是 5 级', () => {
    const v = skillBarSlots('huanling', 1, zeros(3), 0, -1)
    expect(v.every((s) => s.locked)).toBe(true)
    expect(v[0].unlockLevel).toBe(5)
  })

  it('CD 比例按各自招式的 cd 归一化', () => {
    const cds = zeros(7)
    cds[0] = CLASSES.jianshi.moves[0].cd / 2
    const v = skillBarSlots('jianshi', 25, cds, 0, -1)
    expect(v[0].ratio).toBeCloseTo(0.5, 6)
    expect(v[1].ratio).toBe(0)
  })

  it('CD 比例钳在 0~1', () => {
    const cds = zeros(7)
    cds[0] = 999
    expect(skillBarSlots('jianshi', 25, cds, 0, -1)[0].ratio).toBe(1)
  })

  it('正在蓄气的那一格标 casting，别的不标', () => {
    const v = skillBarSlots('yinyangshi', 25, zeros(7), 0.3, 1)
    expect(v[1].casting).toBe(true)
    expect(v[0].casting).toBe(false)
  })

  it('castRemain 为 0 时谁都不在蓄气', () => {
    const v = skillBarSlots('yinyangshi', 25, zeros(7), 0, 1)
    expect(v.every((s) => !s.casting)).toBe(true)
  })

  it('名字取自招式表', () => {
    expect(skillBarSlots('haojie', 1, zeros(7), 0, -1)[0].name).toBe('霸王斧')
  })

  it('skillCds 比格子短也不炸 —— 快照可能比本地的职业配置晚一帧', () => {
    const v = skillBarSlots('jianshi', 25, [], 0, -1)
    expect(v).toHaveLength(7)
    expect(v.every((s) => s.ratio === 0)).toBe(true)
  })
})

describe('cdLeft', () => {
  it('等于该槽的剩余秒数 —— 格子上要印的是这个数，不是从 ratio 反推', () => {
    const slots = skillBarSlots('jianshi', 25, [0, 3.4, 0, 0, 0, 0, 0], 0, -1)
    expect(slots[1].cdLeft).toBeCloseTo(3.4, 9)
    expect(slots[0].cdLeft).toBe(0)
  })

  it('永不为负 —— 快照抖动时 skillCds 可能是极小的负数', () => {
    for (const s of skillBarSlots('jianshi', 25, [-0.02, -5], 0, -1)) {
      expect(s.cdLeft).toBeGreaterThanOrEqual(0)
    }
  })

  it('skillCds 比格子短时补 0 —— 快照比本地配置晚一帧', () => {
    const slots = skillBarSlots('jianshi', 25, [1.5], 0, -1)
    expect(slots).toHaveLength(7)
    for (let i = 1; i < slots.length; i++) expect(slots[i].cdLeft).toBe(0)
  })

  it('cdLeft > 0 与 ratio > 0 同进同退 —— 不同步会出现「有秒数但没遮罩」', () => {
    const slots = skillBarSlots('jianshi', 25, [0, 2, 0, 0.001, 0, 0, 0], 0, -1)
    for (const s of slots) expect(s.cdLeft > 0).toBe(s.ratio > 0)
  })
})
