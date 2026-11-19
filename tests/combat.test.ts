import { describe, it, expect } from 'vitest'
import { circlesOverlap, inLine, inRange, lockRangeOf, nearestLockable } from '../shared/combat'
import {
  CLASSES, CLASS_IDS, attackCdFor, attackRangeOf, maxHpFor, powerFor, type AttackSpec,
} from '../shared/classes'
import { MOB_R, PLAYER_R } from '../shared/constants'
import { BAJUN_EAST } from '../shared/map'
import type { ClassId } from '../shared/types'

/**
 * 第 2 轮之前每职业只有一招，测试里写的是 CLASSES[x].skill。
 * 现在招式在 moves 里，那一招各自落在这些槽位上：
 * 剑荡八荒 6 / 霸王斧 0 / 狂炎涌 1 / 真元入体 1 / 灵脉结络 0 / 箭阵 0。
 * 顺带记下各自的解锁等级 —— resolvePlayerAction 会查 move.level > p.level。
 */
const SKILL_SLOT: Record<ClassId, number> = {
  jianshi: 6, haojie: 0, yinyangshi: 1, xianshushi: 2, huanling: 0, youxia: 0,
}
const SKILL_LEVEL: Record<ClassId, number> = {
  jianshi: 25, haojie: 1, yinyangshi: 1, xianshushi: 5, huanling: 5, youxia: 1,
}


describe('circlesOverlap', () => {
  it('圆心重合必然相交', () => {
    expect(circlesOverlap(0, 0, 1, 0, 0, 1)).toBe(true)
  })

  it('相离不相交', () => {
    expect(circlesOverlap(0, 0, 5, 20, 0, 5)).toBe(false)
  })

  it('恰好外切不算相交（与横版时代 boxesOverlap 的贴边规则一致）', () => {
    expect(circlesOverlap(0, 0, 5, 10, 0, 5)).toBe(false)
    expect(circlesOverlap(0, 0, 5, 9.9, 0, 5)).toBe(true)
  })

  it('两轴对称，斜向也正确', () => {
    // 圆心距 5，半径和 6 → 相交
    expect(circlesOverlap(0, 0, 3, 3, 4, 3)).toBe(true)
    // 圆心距 5，半径和 4 → 不交
    expect(circlesOverlap(0, 0, 2, 3, 4, 2)).toBe(false)
  })
})

describe('inRange', () => {
  it('圆心距小于 range 加双方半径时够得着', () => {
    expect(inRange(0, 0, PLAYER_R, 60, 0, MOB_R, 60)).toBe(true)
  })

  it('超出 range 加双方半径时打不到', () => {
    const limit = 60 + PLAYER_R + MOB_R
    expect(inRange(0, 0, PLAYER_R, limit + 1, 0, MOB_R, 60)).toBe(false)
  })

  it('半径算进射程：贴身重叠时一定打得到', () => {
    expect(inRange(0, 0, PLAYER_R, 4, 4, MOB_R, 60)).toBe(true)
  })

  it('等价于把自己的圆放大 range 再判相交', () => {
    for (const d of [10, 50, 80, 93, 94, 200]) {
      expect(inRange(0, 0, PLAYER_R, d, 0, MOB_R, 60))
        .toBe(circlesOverlap(0, 0, PLAYER_R + 60, d, 0, MOB_R))
    }
  })

  it.each([
    { name: '怪', r: MOB_R },
    { name: '切磋玩家', r: PLAYER_R },
  ])('实际近战招式对$name的锁定与命中使用相同的世界坐标边界', ({ r }) => {
    const spec = CLASSES.jianshi.attack.spec
    if (spec.kind !== 'targeted') throw new Error('剑侍普攻应为 targeted')
    const lockRange = lockRangeOf(spec)!
    const { spawnX: ax, spawnY: ay } = BAJUN_EAST
    const edge = spec.range + PLAYER_R + r

    for (const offset of [-0.25, 0, 0.25]) {
      // 放在出生点左侧，覆盖非原点、负方向的内侧/外切/外侧。
      const target = { id: 'target', x: ax - edge - offset, y: ay, dead: false, r }
      expect(inRange(ax, ay, PLAYER_R, target.x, target.y, r, spec.range))
        .toBe(offset < 0)
      expect(nearestLockable([target], ax, ay, PLAYER_R, lockRange))
        .toBe(offset < 0 ? target.id : null)
    }
  })
})

describe('attackRangeOf', () => {
  it('近战职业取 targeted.range', () => {
    expect(attackRangeOf('jianshi')).toBe(60)
    expect(attackRangeOf('haojie')).toBe(60)
  })

  it('远程职业取 projectile.maxRange', () => {
    expect(attackRangeOf('yinyangshi')).toBe(224)
    // 仙术士的普攻已改成官方 1 级的「水瀑」（210 × 0.8）
    expect(attackRangeOf('xianshushi')).toBe(168)
    expect(attackRangeOf('huanling')).toBe(192)
    expect(attackRangeOf('youxia')).toBe(264)
  })

  it('与 CLASSES 表里的字段是同一个数，没有第二份真相', () => {
    const j = CLASSES.jianshi.attack.spec
    if (j.kind !== 'targeted') throw new Error('剑侍普攻应为 targeted')
    expect(attackRangeOf('jianshi')).toBe(j.range)
  })
})

describe('lockRangeOf 对畸谱不抛出，也不返回不可用的射程', () => {
  it('空谱、非有限或非正射程返回 null —— 自动锁定与闸门据此跳过', () => {
    expect(lockRangeOf(null as unknown as AttackSpec)).toBeNull()
    expect(lockRangeOf(undefined as unknown as AttackSpec)).toBeNull()
    expect(lockRangeOf({ kind: 'targeted', range: NaN, dmgMul: 1, dmgType: 'phys' })).toBeNull()
    expect(lockRangeOf({ kind: 'targeted', range: -5, dmgMul: 1, dmgType: 'phys' })).toBeNull()
    expect(lockRangeOf({ kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9, dmgMul: 1, dmgType: 'phys', maxRange: Infinity })).toBeNull()
    expect(lockRangeOf({ kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9, dmgMul: 1, dmgType: 'phys', maxRange: NaN })).toBeNull()
  })
  it('正常谱仍返回原射程', () => {
    expect(lockRangeOf({ kind: 'targeted', range: 60, dmgMul: 1, dmgType: 'phys' })).toBe(60)
    expect(lockRangeOf({ kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9, dmgMul: 1, dmgType: 'phys', maxRange: 264 })).toBe(264)
    expect(lockRangeOf({ kind: 'self_aoe', radius: 60, dmgMul: 1, dmgType: 'phys', knockback: 0 })).toBeNull()
  })
})

describe('锁定制下的职业差异', () => {
  /**
   * 横版时代豪杰靠「命中盒扫得更高」区别于剑侍（height 52 vs 44）。
   * 锁定制没有命中盒，那条差异消失了——两把武器射程都是 60。
   * 现在的差异只剩数值面，这条测试把这个事实钉住，
   * 免得以后有人以为职业手感丢了是 bug。
   */
  it('剑侍与豪杰射程相同，差异落在血量、攻击力与出手速度上', () => {
    expect(attackRangeOf('haojie')).toBe(attackRangeOf('jianshi'))
    // 前三条现在都是四属性派生出来的：体质 → 血量、武力 → 物理伤害、敏捷 → 攻速
    expect(maxHpFor('haojie', 1)).toBeGreaterThan(maxHpFor('jianshi', 1))
    expect(powerFor('haojie', 1, 'phys')).toBeGreaterThan(powerFor('jianshi', 1, 'phys'))
    expect(attackCdFor('haojie', 1)).toBeGreaterThan(attackCdFor('jianshi', 1))
    // 移速仍是职业常数，不由属性驱动
    expect(CLASSES.haojie.speed).toBeLessThan(CLASSES.jianshi.speed)
  })
})

describe('伤害类型', () => {
  it('六个带伤害的原型都标了 dmgType，两个治疗原型没有', () => {
    for (const id of CLASS_IDS) {
      for (const spec of [CLASSES[id].attack.spec, CLASSES[id].moves[SKILL_SLOT[id]].spec]) {
        if (spec.kind === 'ally_buff' || spec.kind === 'ally_area'
          || spec.kind === 'ally_area_buff' || spec.kind === 'ally_heal'
          || spec.kind === 'dispel' || spec.kind === 'trap_field'
          || spec.kind === 'guard_field') {
          expect('dmgType' in spec).toBe(false)
        } else {
          expect(spec.dmgType === 'phys' || spec.dmgType === 'magic').toBe(true)
        }
      }
    }
  })

  /** 按招式本身分类，不按职业：箭阵射的是箭所以物理，铃鸣是法铃音波所以法术 */
  it('物理三职业的招式是物理，法系三职业的是法术', () => {
    const typeOf = (s: AttackSpec): string => ('dmgType' in s ? s.dmgType : '无')
    expect(typeOf(CLASSES.jianshi.attack.spec)).toBe('phys')
    expect(typeOf(CLASSES.jianshi.moves[6].spec)).toBe('phys')
    expect(typeOf(CLASSES.haojie.moves[0].spec)).toBe('phys')
    expect(typeOf(CLASSES.youxia.moves[0].spec)).toBe('phys')
    expect(typeOf(CLASSES.yinyangshi.attack.spec)).toBe('magic')
    expect(typeOf(CLASSES.huanling.attack.spec)).toBe('magic')
    expect(typeOf(CLASSES.xianshushi.attack.spec)).toBe('magic')
    // 真元入体是治疗，不吃属性 —— 官方原文就是「每 3 秒回复 70 点」的定值
    expect(typeOf(CLASSES.xianshushi.moves[1].spec)).toBe('无')
  })

  /**
   * 非主属性恒为 0，所以「取错了属性」的后果是 0 伤害而不是数值偏差。
   * 这条把 dmgType 的标注与 ATTRS_BASE 的主属性绑在一起。
   */
  it('每个招式的 dmgType 都指向本职业那条非零属性', () => {
    for (const id of CLASS_IDS) {
      for (const spec of [CLASSES[id].attack.spec, CLASSES[id].moves[SKILL_SLOT[id]].spec]) {
        if (spec.kind === 'ally_buff' || spec.kind === 'ally_area'
          || spec.kind === 'ally_area_buff' || spec.kind === 'ally_heal'
          || spec.kind === 'dispel' || spec.kind === 'trap_field'
          || spec.kind === 'guard_field') continue
        expect(powerFor(id, 1, spec.dmgType)).toBeGreaterThan(0)
      }
    }
  })
})

describe('inLine（前方线形判定，唤灵 灵脉结络）', () => {
  const RANGE = 208
  const WIDTH = 76

  it('正前方线上的目标命中', () => {
    expect(inLine(0, 0, 0, RANGE, WIDTH, 100, 0, MOB_R)).toBe(true)
  })

  it('超过线长打不到', () => {
    expect(inLine(0, 0, 0, RANGE, WIDTH, RANGE + MOB_R + 5, 0, MOB_R)).toBe(false)
  })

  it('身后的目标打不到 —— 这是它与 self_aoe 的关键区别', () => {
    expect(inLine(0, 0, 0, RANGE, WIDTH, -100, 0, MOB_R)).toBe(false)
  })

  it('偏出线宽的目标打不到', () => {
    // 半宽 38 + 目标半径 18 = 56 是边界
    expect(inLine(0, 0, 0, RANGE, WIDTH, 100, 55, MOB_R)).toBe(true)
    expect(inLine(0, 0, 0, RANGE, WIDTH, 100, 57, MOB_R)).toBe(false)
  })

  it('射程或半径是 Infinity 时不该让远处目标也命中', () => {
    expect(inLine(0, 0, 0, Infinity, WIDTH, 1000, 0, MOB_R)).toBe(false)
    expect(inLine(0, 0, 0, RANGE, WIDTH, 1000, 0, Infinity)).toBe(false)
  })

  it('朝向转过去之后，原来打不到的目标就打得到了', () => {
    // 目标在正下方
    expect(inLine(0, 0, 0, RANGE, WIDTH, 0, 120, MOB_R)).toBe(false)
    expect(inLine(0, 0, Math.PI / 2, RANGE, WIDTH, 0, 120, MOB_R)).toBe(true)
  })

  it('斜向 45° 也对：沿轴 100 处、垂直偏 0 命中', () => {
    const a = Math.PI / 4
    const d = 100
    expect(inLine(0, 0, a, RANGE, WIDTH, Math.cos(a) * d, Math.sin(a) * d, MOB_R)).toBe(true)
  })

  it('贴身的目标也算命中（起点处不漏）', () => {
    expect(inLine(0, 0, 0, RANGE, WIDTH, 0, 0, MOB_R)).toBe(true)
  })

  it('一条线能同时罩住多个目标 —— 官方原文「前方对多个目标造成伤害」', () => {
    const hits = [40, 90, 150, 200].filter((d) => inLine(0, 0, 0, RANGE, WIDTH, d, 0, MOB_R))
    expect(hits).toHaveLength(4)
  })

  it.each([
    { name: '向右', facing: 0, fx: 1, fy: 0, sx: 0, sy: 1 },
    { name: '向下', facing: Math.PI / 2, fx: 0, fy: 1, sx: -1, sy: 0 },
    { name: '向左', facing: Math.PI, fx: -1, fy: 0, sx: 0, sy: -1 },
    { name: '向上', facing: -Math.PI / 2, fx: 0, fy: -1, sx: 1, sy: 0 },
  ])('出生点$name施法时，前后、双侧与端点按同一范围判定', ({ facing, fx, fy, sx, sy }) => {
    const spec = CLASSES.huanling.moves.find((m) => m.name === '灵脉结络')!.spec
    if (spec.kind !== 'line_aoe') throw new Error('灵脉结络应为 line_aoe')
    const { spawnX: ax, spawnY: ay } = BAJUN_EAST
    // 用四向整数轴放置目标，不用被测函数的三角投影计算期望值。
    const hit = (along: number, across: number): boolean => inLine(
      ax, ay, facing, spec.range, spec.width,
      ax + fx * along + sx * across, ay + fy * along + sy * across, MOB_R,
    )
    const middle = spec.range / 2
    const side = spec.width / 2 + MOB_R

    expect(hit(middle, 0)).toBe(true)
    expect(hit(-MOB_R + 1, 0)).toBe(true)
    expect(hit(-MOB_R - 1, 0)).toBe(false)
    expect(hit(spec.range + MOB_R - 1, 0)).toBe(true)
    expect(hit(spec.range + MOB_R + 1, 0)).toBe(false)
    expect(hit(middle, side - 1)).toBe(true)
    expect(hit(middle, -side + 1)).toBe(true)
    expect(hit(middle, side + 1)).toBe(false)
    expect(hit(middle, -side - 1)).toBe(false)
  })
})
