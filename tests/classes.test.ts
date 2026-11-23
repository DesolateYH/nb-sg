import { describe, it, expect } from 'vitest'
import { CLASSES, CLASS_IDS, attackCdFor, attackRangeOf, castTimeOf, damageOf, isClassId, maxHpFor, powerFor } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import type { ClassId, ItemId } from '../shared/types'

/**
 * 招式相关的断言全部搬到 tests/moves.test.ts 了 —— 第 2 轮之后招式在
 * MOVES 里，一个职业 3~7 招，那边逐条守着「射程 = 官方 ×0.8」「官方 CD」
 * 「官方级别」「level 升序」，比原来只守 12 招（6 普攻 + 6 技能）强得多。
 *
 * 这个文件只留下不属于任何单招的东西：物品表、职业名单、职业常数。
 */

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

  it('查不到的 id 返回中文兜底，不抛错 —— id 可能来自存档或协议', () => {
    expect(itemName('toString' as ItemId)).toBe('未知物品')
    expect(itemName('nope' as ItemId)).toBe('未知物品')
    expect(itemName('tiejian')).toBe('铁剑')
  })

  it('金创药是消耗品，材料不是', () => {
    expect(ITEMS.jinchuangyao.kind).toBe('consumable')
    expect(ITEMS.dongwupi.kind).toBe('material')
    // 秘籍第 2 轮降级成普通材料：招式改成按等级解锁，秘籍不再解锁任何东西
    expect(ITEMS.mj_kuangyanyong.kind).toBe('material')
  })

  it('再也没有 manual 这一类 —— 秘籍已经降级', () => {
    for (const id of Object.keys(ITEMS) as (keyof typeof ITEMS)[]) {
      expect(ITEMS[id].kind, id).not.toBe('manual')
    }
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

  it('普攻名是官方名称', () => {
    // 「开山斧」不是「斧击」；「水瀑」才是仙术士的 1 级基础攻击（寒冰刺是 15 级）
    const names: Record<ClassId, string> = {
      jianshi: '横剑击', haojie: '开山斧', yinyangshi: '炽炎袭',
      xianshushi: '水瀑', huanling: '铃鸣', youxia: '白羽箭',
    }
    for (const id of CLASS_IDS) expect(CLASSES[id].attack.name).toBe(names[id])
  })

  /**
   * **只剩两个职业常数了**：移速与渲染主色。
   * maxHp / atk / attackCd 早已改由 shared/attrs.ts 的四条属性派生
   * （黄金值在 tests/attrs.test.ts）；skillCd / 招式名 / 招式 spec
   * 第 2 轮搬进了 MoveDef（守卫在 tests/moves.test.ts）。
   */
  it('移速逐条对上', () => {
    const speed: Record<ClassId, number> = {
      jianshi: 220, haojie: 180, yinyangshi: 200,
      xianshushi: 200, huanling: 200, youxia: 210,
    }
    for (const id of CLASS_IDS) expect(CLASSES[id].speed).toBe(speed[id])
  })

  it('每个职业都有渲染主色', () => {
    for (const id of CLASS_IDS) expect(CLASSES[id].tint).toBeGreaterThan(0)
  })

  it('ClassConfig 上再也没有单数的招式字段', () => {
    // 「一个职业只有一招」时代的形状：skillCd / attackName / skillName / skill / manual
    for (const id of CLASS_IDS) {
      const cfg = CLASSES[id] as unknown as Record<string, unknown>
      for (const gone of ['skillCd', 'attackName', 'skillName', 'skill', 'manual']) {
        expect(gone in cfg, `${id}.${gone}`).toBe(false)
      }
    }
  })

  it('isClassId 拒绝非法值', () => {
    expect(isClassId('jianshi')).toBe(true)
    expect(isClassId('youxia')).toBe(true)
    expect(isClassId('tianweihuanling')).toBe(false)
    expect(isClassId(42)).toBe(false)
    expect(isClassId(null)).toBe(false)
  })
})

describe('派生查询', () => {
  it('attackRangeOf 读的是普攻的射程', () => {
    // 剑侍横剑击 75 × 0.8 = 60；游侠白羽箭 330 × 0.8 = 264，全场最远
    expect(attackRangeOf('jianshi')).toBe(60)
    expect(attackRangeOf('youxia')).toBe(264)
  })

  it('castTimeOf 按槽位取，越界返回 0', () => {
    // 阴阳士每一招都蓄气
    expect(castTimeOf('yinyangshi', 0)).toBeGreaterThan(0)
    // 剑侍一招都不蓄气
    expect(castTimeOf('jianshi', 0)).toBe(0)
    expect(castTimeOf('jianshi', 99)).toBe(0)
    expect(castTimeOf('huanling', 3)).toBe(0)   // 唤灵只有 3 招
  })

  it('damageOf 对非法数值不产出负伤害或 NaN —— 这会污染调用方血量', () => {
    // 正常路径不受影响
    expect(damageOf(20, 1.5)).toBe(30)
    // 负基数/负倍率不能变成治疗
    expect(damageOf(-5, 1.5)).toBe(0)
    expect(damageOf(10, -2)).toBe(0)
    // 非有限值不能让血量变成 NaN 或 Infinity
    expect(damageOf(NaN, 1.5)).toBe(0)
    expect(damageOf(10, NaN)).toBe(0)
    expect(damageOf(Infinity, 1.5)).toBe(0)
    expect(damageOf(10, Infinity)).toBe(0)
  })

  it('damageOf 溢出成 Infinity 时返回 0 —— 有限输入乘出无限也不能写进血量', () => {
    // MAX_VALUE 本身是有限数，现有守门放它过去；乘 2 之后溢出成 Infinity，
    // Math.round(Infinity) 还是 Infinity，写进 hp 后任何比较都恒假。
    expect(damageOf(Number.MAX_VALUE, 2)).toBe(0)
    expect(damageOf(Number.MAX_VALUE, -2)).toBe(0)
    expect(damageOf(-Number.MAX_VALUE, 2)).toBe(0)
    // 没溢出的大数仍然正常结算，不能被连带削掉
    expect(damageOf(Number.MAX_VALUE, 0.5)).toBeGreaterThan(0)
  })
})

describe('maxHpFor 输入清洗', () => {
  it('未知职业返回 0，不抛错', () => {
    expect(maxHpFor('nope' as any, 5)).toBe(0)
    expect(maxHpFor(null as any, 5)).toBe(0)
  })

  it('非有限等级退化到 1 级派生，不产生 NaN', () => {
    expect(Number.isFinite(maxHpFor('jianshi', NaN))).toBe(true)
  })
})

describe('attackCdFor 输入清洗', () => {
  it('未知职业返回 Infinity，不抛错且不会无限普攻', () => {
    expect(attackCdFor('nope' as any, 5)).toBe(Infinity)
    expect(attackCdFor(null as any, 5)).toBe(Infinity)
  })
})

describe('powerFor 输入清洗', () => {
  it('未知职业返回 0，不抛错', () => {
    expect(powerFor('nope' as any, 5, 'phys')).toBe(0)
    expect(powerFor(null as any, 5, 'magic')).toBe(0)
  })
})
