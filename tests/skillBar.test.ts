import { describe, it, expect, vi } from 'vitest'
import { drawSkillBar, skillBarSlots } from '../client/render/skillBar'
import { CLASSES } from '../shared/classes'
import type { ClassId } from '../shared/types'

const zeros = (n: number): number[] => Array.from({ length: n }, () => 0)

function fakeGfx(count: number): any {
  const text = (): any => ({
    setPosition: vi.fn(), setText: vi.fn(), setColor: vi.fn(), setFontSize: vi.fn(),
  })
  return {
    g: {
      clear: vi.fn(), fillStyle: vi.fn(), fillRoundedRect: vi.fn(), fillRect: vi.fn(),
      lineStyle: vi.fn(), strokeRoundedRect: vi.fn(),
    },
    labels: Array.from({ length: count }, text),
    keys: Array.from({ length: count }, text),
    cds: Array.from({ length: count }, text),
  }
}

describe('skillBarSlots', () => {
  it('格子数 = 该职业招式总数，未解锁的也占位', () => {
    expect(skillBarSlots('jianshi', 1, zeros(7), 0, -1)).toHaveLength(7)
    expect(skillBarSlots('huanling', 1, zeros(CLASSES.huanling.moves.length), 0, -1))
      .toHaveLength(CLASSES.huanling.moves.length)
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

  it('唤灵 1 级只有真言灵障解锁，攻击招灵脉结络仍锁到 5 级', () => {
    const v = skillBarSlots('huanling', 1, zeros(CLASSES.huanling.moves.length), 0, -1)
    expect(v[0].name).toBe('真言灵障')
    expect(v[0].locked).toBe(false)
    expect(v.slice(1).every((s) => s.locked)).toBe(true)
    expect(v[1].unlockLevel).toBe(5)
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

describe('冷却读数的显示', () => {
  it('CD 只剩 0.04 秒时不印「0.0」 —— 看着像好了、按下去却没反应', () => {
    // toFixed(1) 会把 0.04 打印成 0.0，而 ratio 仍 > 0（遮罩还在）。
    // 玩家读到 0.0 就等于被告知可以放，结果白按一次。
    const gfx = fakeGfx(7)
    const slots = skillBarSlots('jianshi', 25, [0.04, 0, 0, 0, 0, 0, 0], 0, -1)
    drawSkillBar(gfx, 800, 600, slots)
    const shown = gfx.cds[0].setText.mock.calls.map((c: string[]) => c[0])
    expect(shown, '0.0 会被读成「已就绪」').not.toContain('0.0')
    expect(shown).toContain('0.1')
  })

  it('10 秒以上取整秒、10 秒以下保留一位小数', () => {
    const gfx = fakeGfx(7)
    const slots = skillBarSlots('jianshi', 25, [12.3, 3.46, 0, 0, 0, 0, 0], 0, -1)
    drawSkillBar(gfx, 800, 600, slots)
    expect(gfx.cds[0].setText).toHaveBeenCalledWith('13')
    expect(gfx.cds[1].setText).toHaveBeenCalledWith('3.5')
    expect(gfx.cds[2].setText).toHaveBeenCalledWith('')
  })
})

describe('skillBarSlots 的输入防御', () => {
  it('未知职业不炸 —— 快照职业比本地表新时返回空，不让整帧渲染抛错', () => {
    expect(skillBarSlots('nope' as unknown as ClassId, 25, [], 0, -1)).toEqual([])
  })

  it('原形属性名也不炸 —— CLASSES[toString] 须先判自有属性再取', () => {
    expect(skillBarSlots('toString' as unknown as ClassId, 25, [], 0, -1)).toEqual([])
    expect(skillBarSlots('constructor' as unknown as ClassId, 25, [], 0, -1)).toEqual([])
  })

  it('skillCds 非数组时按空表处理 —— 快照坏读数不能让整栏抛错', () => {
    const v = skillBarSlots('jianshi', 25, null as unknown as number[], 0, -1)
    expect(v).toHaveLength(7)
    expect(v.every((s) => s.ratio === 0 && s.cdLeft === 0)).toBe(true)
  })

  it('等级 NaN 时按 1 级处理 —— NaN > 任何数都是 false，会把整栏判成全解锁', () => {
    const v = skillBarSlots('jianshi', NaN, zeros(7), 0, -1)
    expect(v[0].locked).toBe(false)
    expect(v[2].locked).toBe(true)
  })

  it('等级为负时按 1 级处理 —— 0 级会把 1 级招也锁死', () => {
    const v = skillBarSlots('jianshi', -3, zeros(7), 0, -1)
    expect(v[0].locked).toBe(false)
    expect(v[2].locked).toBe(true)
  })

  it('skillCds 里的 NaN 与 Infinity 按 0 处理', () => {
    const v = skillBarSlots('jianshi', 25, [NaN, Infinity, -3, 2], 0, -1)
    for (const s of v) {
      expect(Number.isFinite(s.ratio)).toBe(true)
      expect(s.ratio).toBeGreaterThanOrEqual(0)
      expect(s.ratio).toBeLessThanOrEqual(1)
      expect(Number.isFinite(s.cdLeft)).toBe(true)
      expect(s.cdLeft).toBeGreaterThanOrEqual(0)
    }
    expect(v[0].ratio).toBe(0)
    expect(v[1].cdLeft).toBe(0)
  })
})
