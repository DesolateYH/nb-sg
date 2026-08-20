import { describe, it, expect } from 'vitest'
import { CLASSES, CLASS_IDS, isClassId, manualFor, classOfManual } from '../shared/classes'
import type { AttackSpec } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import type { ClassId } from '../shared/types'

describe('物品表', () => {
  it('每个 ItemId 都有中文名', () => {
    for (const id of Object.keys(ITEMS) as (keyof typeof ITEMS)[]) {
      expect(ITEMS[id].name.length).toBeGreaterThan(0)
      expect(itemName(id)).toBe(ITEMS[id].name)
    }
  })

  it('五铢与金创药用的是原作名称', () => {
    expect(ITEMS.wuzhu.name).toBe('五铢')
    expect(ITEMS.jinchuangyao.name).toBe('金创药')
  })

  it('金创药是消耗品，材料不是', () => {
    expect(ITEMS.jinchuangyao.kind).toBe('consumable')
    expect(ITEMS.dongwupi.kind).toBe('material')
    expect(ITEMS.mj_kuangyanyong.kind).toBe('manual')
  })
})

describe('职业表', () => {
  it('官方 6 个基础职业全部实现', () => {
    expect(CLASS_IDS).toEqual([
      'jianshi', 'haojie', 'yinyangshi', 'xianshushi', 'huanling', 'youxia',
    ])
  })

  it('职业名是原作名称', () => {
    expect(CLASSES.jianshi.name).toBe('剑侍')
    expect(CLASSES.haojie.name).toBe('豪杰')
    expect(CLASSES.yinyangshi.name).toBe('阴阳士')
    expect(CLASSES.xianshushi.name).toBe('仙术士')
    expect(CLASSES.huanling.name).toBe('唤灵')
    expect(CLASSES.youxia.name).toBe('游侠')
  })

  it('技能名是原作招式名', () => {
    expect(CLASSES.jianshi.skillName).toBe('剑荡八荒')
    expect(CLASSES.haojie.skillName).toBe('霸王斧')
    expect(CLASSES.yinyangshi.skillName).toBe('狂炎涌')
    expect(CLASSES.xianshushi.skillName).toBe('真元入体')
    expect(CLASSES.huanling.skillName).toBe('灵脉结络')
    expect(CLASSES.youxia.skillName).toBe('箭阵')
  })

  it('spec 的属性数值逐条对上', () => {
    const table: Record<ClassId, [number, number, number, number, number]> = {
      // maxHp, atk, speed, attackCd, skillCd
      jianshi: [120, 12, 220, 0.35, 6],
      haojie: [160, 15, 180, 0.6, 8],
      yinyangshi: [90, 10, 200, 0.5, 7],
      xianshushi: [100, 8, 200, 0.5, 10],
      huanling: [110, 9, 200, 0.4, 7],
      youxia: [95, 13, 210, 0.55, 12],
    }
    for (const id of CLASS_IDS) {
      const c = CLASSES[id]
      expect([c.maxHp, c.atk, c.speed, c.attackCd, c.skillCd]).toEqual(table[id])
    }
  })

  it('6 个职业的技能覆盖 6 种不同原型', () => {
    const kinds = CLASS_IDS.map((id) => CLASSES[id].skill.kind)
    expect(new Set(kinds).size).toBe(6)
    expect(kinds).toContain('arrow_field')
    expect(kinds).toContain('line_aoe')
    expect(kinds).toContain('self_aoe')
    expect(kinds).toContain('targeted')
    expect(kinds).toContain('ground_aoe')
    expect(kinds).toContain('ally_area')
  })

  it('霸王斧带 2 秒昏迷', () => {
    const s = CLASSES.haojie.skill
    expect(s.kind).toBe('targeted')
    if (s.kind === 'targeted') expect(s.stun).toBe(2)
  })

  it('寒冰刺带 1.5 秒减速', () => {
    const a = CLASSES.xianshushi.attack
    expect(a.kind).toBe('projectile')
    if (a.kind === 'projectile') expect(a.slow).toBe(1.5)
  })

  it('狂炎涌蓄气 0.6 秒、半径 80', () => {
    const s = CLASSES.yinyangshi.skill
    expect(s.kind).toBe('ground_aoe')
    if (s.kind === 'ground_aoe') {
      expect(s.castTime).toBe(0.6)
      expect(s.radius).toBe(80)
    }
  })

  it('真元入体是治疗 60 的友方范围', () => {
    const s = CLASSES.xianshushi.skill
    expect(s.kind).toBe('ally_area')
    if (s.kind === 'ally_area') {
      expect(s.heal).toBe(60)
      expect(s.radius).toBe(168)
    }
  })

  it('每个职业各有一本互不重复的秘籍，且能反查回职业', () => {
    const manuals = CLASS_IDS.map(manualFor)
    expect(new Set(manuals).size).toBe(CLASS_IDS.length)
    for (const id of CLASS_IDS) {
      expect(classOfManual(manualFor(id))).toBe(id)
    }
    expect(classOfManual('wuzhu')).toBeNull()
  })

  it('isClassId 拒绝非法值', () => {
    expect(isClassId('jianshi')).toBe(true)
    expect(isClassId('youxia')).toBe(true)
    expect(isClassId('tianweihuanling')).toBe(false)
    expect(isClassId(42)).toBe(false)
    expect(isClassId(null)).toBe(false)
  })
})

describe('攻击距离照《QQ三国》官网校准', () => {
  /**
   * 官网资料站公布的攻击距离。这份表是「数值来自官网」这件事的可执行凭证——
   * 故意与 shared/classes.ts 各写一份，谁手改了那边的距离都会在这里被抓住。
   * 出处与三条侧证见 docs/superpowers/specs/2026-08-20-skill-attack-range-design.md 第 2 节。
   */
  const OFFICIAL: Record<ClassId, { attack: number; skill: number }> = {
    jianshi: { attack: 75, skill: 75 },      // 横剑击 / 剑荡八荒
    haojie: { attack: 75, skill: 75 },       // 斧击 / 霸王斧
    yinyangshi: { attack: 280, skill: 280 }, // 炽炎袭 / 狂炎涌
    xianshushi: { attack: 260, skill: 210 }, // 寒冰刺 / 真元入体
    huanling: { attack: 240, skill: 260 },   // 铃鸣（1级）/ 灵脉结络（5级）
    // 白羽箭 1 级 330 是官方数值；箭阵是阵法，官方不公布距离，
    // demo 借同为 1 级的白羽箭那一档做放置距离
    youxia: { attack: 330, skill: 330 },
  }

  /** 官方数值 → demo 像素的统一缩放系数，见 spec 第 3 节 */
  const RANGE_SCALE = 0.8

  /** 「攻击距离」在每种判定原型里落在哪个字段上 */
  function rangeOf(spec: AttackSpec): number {
    switch (spec.kind) {
      // 锁定制：射程就是圆心距上限，不再有命中盒
      case 'targeted': return spec.range
      case 'self_aoe': return spec.radius
      case 'projectile': return spec.maxRange
      // 施法者 → 落点；radius 是作用半径，官方未公布，不在校准范围内
      case 'ground_aoe': return spec.range
      case 'ally_area': return spec.radius
      // 前方线形群攻：range 是线长
      case 'line_aoe': return spec.range
      // 阵法：range 是放置距离
      case 'arrow_field': return spec.range
    }
  }

  for (const id of CLASS_IDS) {
    const c = CLASSES[id]
    it(`${c.name}：${c.attackName} 与 ${c.skillName} 的距离 = 官方 × ${RANGE_SCALE}`, () => {
      expect(rangeOf(c.attack)).toBe(Math.round(OFFICIAL[id].attack * RANGE_SCALE))
      expect(rangeOf(c.skill)).toBe(Math.round(OFFICIAL[id].skill * RANGE_SCALE))
    })
  }

})
