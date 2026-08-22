import { describe, it, expect } from 'vitest'
import { CLASSES, CLASS_IDS, isClassId, manualFor, classOfManual } from '../shared/classes'
import type { AttackSpec } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import { STATUSES, scaleOfficial } from '../shared/status'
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
    // 官方名是「开山斧」，不是「斧击」
    expect(CLASSES.haojie.attackName).toBe('开山斧')
    // 官方 1 级基础攻击是「水瀑」，寒冰刺是 15 级且需要蓄气
    expect(CLASSES.xianshushi.attackName).toBe('水瀑')
    expect(CLASSES.huanling.skillName).toBe('灵脉结络')
    expect(CLASSES.youxia.skillName).toBe('箭阵')
  })

  /**
   * 只剩两个职业常数了：maxHp / atk / attackCd 已经改由 shared/attrs.ts
   * 的四条属性派生，那 18 个数的黄金值断言在 tests/attrs.test.ts 里，
   * **不在这儿写第三份**。
   */
  it('职业常数（移速与技能 CD）逐条对上', () => {
    const table: Record<ClassId, [number, number]> = {
      // speed, skillCd
      jianshi: [220, 6],
      // skillCd 18 是官方明写的「霸王斧…招式使用时间间隔18秒」
      haojie: [180, 18],
      yinyangshi: [200, 7],
      xianshushi: [200, 10],
      huanling: [200, 7],
      youxia: [210, 12],
    }
    for (const id of CLASS_IDS) {
      const c = CLASSES[id]
      expect([c.speed, c.skillCd]).toEqual(table[id])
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
    expect(kinds).toContain('line_aoe')
    // 真元入体是**单体持续回复**，不是群体瞬回。ally_area 因此没人用了
    expect(kinds).toContain('ally_buff')
    expect(kinds).not.toContain('ally_area')
  })

  it('霸王斧带 2 秒昏迷', () => {
    const s = CLASSES.haojie.skill
    expect(s.kind).toBe('targeted')
    if (s.kind === 'targeted') {
      expect(s.applies).toEqual([{ id: 'hunmi', duration: 2 }])
    }
  })

  it('炽炎袭带追魂 —— 官方带、demo 之前没实现的那条', () => {
    // 官方「令目标进入追魂状态，每 3 秒生命值降低 20 点」，20 ÷ K = 5
    const a = CLASSES.yinyangshi.attack
    expect(a.kind).toBe('projectile')
    if (a.kind === 'projectile') {
      expect(a.applies).toEqual([
        { id: 'zhuihun', duration: 9, mag: scaleOfficial(20) },
      ])
    }
  })

  it('灵脉结络的减速幅度是 demo 自创的 0.5', () => {
    const s = CLASSES.huanling.skill
    expect(s.kind).toBe('line_aoe')
    if (s.kind === 'line_aoe') {
      expect(s.applies).toEqual([{ id: 'jiansu', duration: 2, mag: 0.5 }])
    }
  })

  it('AttackSpec 上再也没有 stun / slow 这两个散字段', () => {
    // 异常一律走 applies，这是「哪一招挂什么异常只有一处出处」的守卫
    for (const cfg of Object.values(CLASSES)) {
      for (const spec of [cfg.attack, cfg.skill]) {
        expect('stun' in spec, cfg.id).toBe(false)
        expect('slow' in spec, cfg.id).toBe(false)
      }
    }
  })

  it('寒冰刺不再当普攻用 —— 它是 15 级且官方写「需要较长的蓄气时间」', () => {
    const a = CLASSES.xianshushi.attack
    expect(a.kind).toBe('projectile')
    // 官方没给水瀑或寒冰刺挂减速，原来那个 slow: 1.5 是 demo 自己加的
    if (a.kind === 'projectile') {
      expect(a.proj).toBe('shuipu')
      expect(a.applies).toBeUndefined()
    }
  })

  it('狂炎涌蓄气 0.6 秒、半径 80', () => {
    const s = CLASSES.yinyangshi.skill
    expect(s.kind).toBe('ground_aoe')
    if (s.kind === 'ground_aoe') {
      expect(s.castTime).toBe(0.6)
      expect(s.radius).toBe(80)
    }
  })

  /**
   * 官方原文：「仙术士5级招式，令己方**单体**处于**再生**状态，
   * **每 3 秒**生命值回复 70 点」。间隔 3 秒是官方数，必须对上；
   * 每跳的量按 demo 的血量尺度缩过（官方那 70 是几千点血的尺度）。
   */
  it('真元入体是己方单体再生，间隔 3 秒是官方数', () => {
    const s = CLASSES.xianshushi.skill
    expect(s.kind).toBe('ally_buff')
    if (s.kind === 'ally_buff') {
      // 间隔归到状态目录了：它是「再生」这个状态的性质，不是招式的性质
      expect(STATUSES.zaisheng.interval).toBe(3)
      expect(s.applies).toEqual([{ id: 'zaisheng', duration: 12, mag: 18 }])
      // 每跳的量按 demo 的血量尺度缩过：官方那 70 是几千点血的尺度，
      // 70 ÷ K = 18 —— K 就是从这一条反解出来的
      expect(s.applies[0].mag).toBe(scaleOfficial(70))
      expect(s.applies[0].duration).toBeGreaterThan(STATUSES.zaisheng.interval!)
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
    // 水瀑是官方明写的 1 级基础攻击（210）。
    // 真元入体官方**没公布距离**——这里借同为低级治疗的回春术那一档
    // （官方「回复距离260」），理由写在 shared/classes.ts 的注释里。
    xianshushi: { attack: 210, skill: 260 },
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
      // 单体再生：range 是挑目标的距离
      case 'ally_buff': return spec.range
      case 'ally_heal': return spec.range
      case 'trap_field': return spec.range
      case 'dispel': return spec.radius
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
