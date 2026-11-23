import { describe, it, expect } from 'vitest'
import { CLASSES, CLASS_IDS, moveOf, skillsOf, type MoveDef } from '../shared/classes'
import { MAX_SKILL_SLOTS } from '../shared/constants'
import { STATUSES } from '../shared/status'

const RANGE_SCALE = 0.8

/** 「攻击距离」在每种判定原型里落在哪个字段上 */
function rangeOf(m: MoveDef): number | null {
  const s = m.spec
  switch (s.kind) {
    case 'targeted': return s.range
    case 'self_aoe': return s.radius
    case 'projectile': return s.maxRange
    case 'ground_aoe': return s.range
    case 'ally_area': return s.radius
    case 'line_aoe': return s.range
    case 'arrow_field': return s.range
    case 'ally_buff': return s.range
    case 'ally_area_buff': return null
    case 'ally_heal': return s.range
    case 'trap_field': return s.range
    case 'guard_field': return s.range
    case 'burn_field': return s.range
    case 'rain_field': return s.range
    case 'dispel': return s.radius
  }
}

/** 该职业的普攻 + 全部技能 */
function allMoves(id: typeof CLASS_IDS[number]): MoveDef[] {
  return [CLASSES[id].attack, ...CLASSES[id].moves]
}

describe('moves 的结构不变量', () => {
  it('每个职业的 moves 按 level 升序 —— 技能栏槽位稳定的前提', () => {
    // 升序 ⇒ 「已学」是数组前缀 ⇒ 槽位随升级永不移动。
    // 不排序的话 filter 出来是稀疏子集，升级时槽位会前后错动
    for (const id of CLASS_IDS) {
      const lv = CLASSES[id].moves.map((m) => m.level)
      for (let i = 1; i < lv.length; i++) {
        expect(lv[i], `${id} moves[${i}]`).toBeGreaterThanOrEqual(lv[i - 1])
      }
    }
  })

  it('skillsOf 的输出恒等于 moves 的前缀', () => {
    for (const id of CLASS_IDS) {
      for (let lv = 1; lv <= 30; lv++) {
        const got = skillsOf(id, lv)
        expect(got, `${id} lv${lv}`).toEqual(CLASSES[id].moves.slice(0, got.length))
      }
    }
  })

  it('等级越高会的招不会变少', () => {
    for (const id of CLASS_IDS) {
      for (let lv = 2; lv <= 30; lv++) {
        expect(skillsOf(id, lv).length).toBeGreaterThanOrEqual(skillsOf(id, lv - 1).length)
      }
    }
  })

  it('没有职业超过 MAX_SKILL_SLOTS 格', () => {
    for (const id of CLASS_IDS) {
      expect(CLASSES[id].moves.length, id).toBeLessThanOrEqual(MAX_SKILL_SLOTS)
    }
  })

  it('招式总数 55，各职业 7/7/7/9/11/14', () => {
    expect(CLASS_IDS.map((id) => CLASSES[id].moves.length)).toEqual([7, 7, 7, 9, 11, 14])
    expect(CLASS_IDS.reduce((n, id) => n + CLASSES[id].moves.length, 0)).toBe(55)
  })

  it('同职业内招式名不重复，普攻也不和技能同名', () => {
    for (const id of CLASS_IDS) {
      const names = allMoves(id).map((m) => m.name)
      expect(new Set(names).size, id).toBe(names.length)
    }
  })

  it('moveOf 越界返回 null', () => {
    expect(moveOf('jianshi', 0)).not.toBeNull()
    expect(moveOf('jianshi', -1)).toBeNull()
    expect(moveOf('jianshi', 99)).toBeNull()
    expect(moveOf('huanling', 11)).toBeNull()  // 唤灵现有 11 招，槽位 0~10
  })
})

describe('招式数值照官方校准', () => {
  it('每招的射程 = 官方距离 × 0.8', () => {
    for (const id of CLASS_IDS) {
      for (const m of allMoves(id)) {
        if (m.official.range === null) continue
        expect(rangeOf(m), `${id} ${m.name}`)
          .toBe(Math.round(m.official.range * RANGE_SCALE))
      }
    }
  })

  it('official.level 与 level 互相印证 —— 谁手改一边都会被抓', () => {
    for (const id of CLASS_IDS) {
      for (const m of CLASSES[id].moves) {
        expect(m.official.level, `${id} ${m.name}`).toBe(m.level)
      }
    }
  })

  it('官方公布过 CD 的那 4 招用的是官方数', () => {
    const official: Record<string, number> = {
      霸王斧: 18, 神工鬼斧: 12, 惊雷裂地: 9, 狂雷七星剑: 8,
    }
    let checked = 0
    for (const id of CLASS_IDS) {
      for (const m of CLASSES[id].moves) {
        if (!(m.name in official)) continue
        expect(m.cd, m.name).toBe(official[m.name])
        checked++
      }
    }
    expect(checked).toBe(4)
  })

  it('阴阳士每一招都要蓄气 —— 官方原文每条都写「需要较长的蓄气时间」', () => {
    for (const m of CLASSES.yinyangshi.moves) {
      expect(m.castTime, m.name).toBeGreaterThan(0)
    }
  })

  it('只有阴阳士与仙术士寒冰刺蓄气，别的职业不蓄气', () => {
    for (const id of CLASS_IDS) {
      if (id === 'yinyangshi') continue
      for (const m of CLASSES[id].moves) {
        if (m.name === '寒冰刺') {
          expect(m.castTime).toBeGreaterThan(0)
          continue
        }
        expect(m.castTime, `${id} ${m.name}`).toBe(0)
      }
    }
  })

  it('每招的 CD 都落在档位表的区间里', () => {
    // 档位表见 shared/classes.ts 的 MOVES 注释：最短 6（单体伤害），
    // 最长 20（清除异常）。**不是「不超过官方最长的 18」** ——
    // 官方只公布了 4 招的间隔，demo 自创的档位可以比官方最长的那个更长，
    // 太极清灵术就是（25 级、清全场不利状态，20 秒）
    for (const id of CLASS_IDS) {
      for (const m of CLASSES[id].moves) {
        expect(m.cd, `${id} ${m.name}`).toBeGreaterThanOrEqual(6)
        expect(m.cd, `${id} ${m.name}`).toBeLessThanOrEqual(20)
      }
    }
  })

  it('普攻没有 CD —— 它走敏捷派生的 attackCd，不占技能栏', () => {
    for (const id of CLASS_IDS) {
      expect(CLASSES[id].attack.cd, id).toBe(0)
      expect(CLASSES[id].attack.level, id).toBe(1)
    }
  })

  it('招式挂的状态 id 都在目录里', () => {
    for (const id of CLASS_IDS) {
      for (const m of allMoves(id)) {
        const applies = 'applies' in m.spec ? m.spec.applies : undefined
        for (const a of applies ?? []) {
          expect(STATUSES[a.id], `${id} ${m.name} ${a.id}`).toBeDefined()
        }
      }
    }
  })
})

describe('几条逐招的官方对照', () => {
  it('剑侍饮血剑舞的追魂 = 官方 −80 ÷ K = 20', () => {
    const m = CLASSES.jianshi.moves.find((m) => m.name === '饮血剑舞')!
    expect(m.spec.kind).toBe('targeted')
    if (m.spec.kind === 'targeted') {
      expect(m.spec.applies).toEqual([{ id: 'zhuihun', duration: 9, mag: 20 }])
    }
  })

  it('剑侍分光斩影的追魂 = 官方 −150 ÷ K = 38', () => {
    const m = CLASSES.jianshi.moves.find((m) => m.name === '分光斩影')!
    if (m.spec.kind === 'targeted') expect(m.spec.applies![0].mag).toBe(38)
  })

  it('金蛇狂舞是 25 级、330 → 264，法系最远', () => {
    const m = CLASSES.yinyangshi.moves.find((m) => m.name === '金蛇狂舞')!
    expect([m.level, m.official.range]).toEqual([25, 330])
    if (m.spec.kind === 'projectile') expect(m.spec.maxRange).toBe(264)
  })

  it('旋风箭挂的是能叠 10 层的追魂风箭', () => {
    const m = CLASSES.youxia.moves.find((m) => m.name === '旋风箭')!
    if (m.spec.kind === 'projectile') {
      expect(m.spec.applies![0].id).toBe('zhuihunfengjian')
    }
    expect(STATUSES.zhuihunfengjian.maxStacks).toBe(10)
  })

  it('唤灵 1 级只有真言灵障，5 级才解锁第一个攻击招灵脉结络', () => {
    expect(CLASSES.huanling.moves[0].name).toBe('真言灵障')
    expect(CLASSES.huanling.moves[1].name).toBe('灵脉结络')
    expect(CLASSES.huanling.moves[1].level).toBe(5)
    expect(skillsOf('huanling', 4).map((m) => m.name)).toEqual(['真言灵障'])
    expect(skillsOf('huanling', 5)).toHaveLength(2)
  })

  it('太极清灵术是 dispel，半径借天降甘霖那一档', () => {
    const m = CLASSES.xianshushi.moves.find((m) => m.name === '太极清灵术')!
    expect(m.spec.kind).toBe('dispel')
    // 官方「本屏范围内」没给数，借同为仙术士群体范围技的天降甘霖：420 × 0.8 = 336
    if (m.spec.kind === 'dispel') expect(m.spec.radius).toBe(336)
  })

  it('两个治疗招的回复量 = 官方 ÷ K', () => {
    const hui = CLASSES.xianshushi.moves.find((m) => m.name === '回春术')!
    const xu = CLASSES.xianshushi.moves.find((m) => m.name === '续命诀')!
    if (hui.spec.kind === 'ally_heal') expect(hui.spec.heal).toBe(31)   // 官方 125
    if (xu.spec.kind === 'ally_heal') expect(xu.spec.heal).toBe(88)     // 官方 350
  })

  it('旋箭阵是 trap_field，挂眩晕、不带伤害', () => {
    const m = CLASSES.youxia.moves.find((m) => m.name === '旋箭阵')!
    expect(m.spec.kind).toBe('trap_field')
    if (m.spec.kind === 'trap_field') {
      expect(m.spec.applies).toEqual([{ id: 'xuanyun', duration: 2 }])
      expect('dmgMul' in m.spec).toBe(false)
    }
  })

  it('燕行术挂的疾影是移速加成（mag > 1）', () => {
    const m = CLASSES.xianshushi.moves.find((m) => m.name === '燕行术')!
    if (m.spec.kind === 'ally_buff') {
      expect(m.spec.applies[0].id).toBe('jiying')
      expect(m.spec.applies[0].mag!).toBeGreaterThan(1)
    }
  })
})

describe('skillsOf 非法等级', () => {
  it('NaN / Infinity / 负数等级按 1 级处理，不抛错也不解锁全部', () => {
    expect(skillsOf('jianshi', NaN)).toEqual(skillsOf('jianshi', 1))
    expect(skillsOf('jianshi', Infinity)).toEqual(skillsOf('jianshi', 1))
    expect(skillsOf('jianshi', -5)).toEqual(skillsOf('jianshi', 1))
  })
})
