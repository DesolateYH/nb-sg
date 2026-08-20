import { describe, it, expect } from 'vitest'
import { circlesOverlap, inRange } from '../shared/combat'
import { CLASSES, attackRangeOf } from '../shared/classes'
import { MOB_R, PLAYER_R } from '../shared/constants'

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
})

describe('attackRangeOf', () => {
  it('近战职业取 targeted.range', () => {
    expect(attackRangeOf('jianshi')).toBe(60)
    expect(attackRangeOf('haojie')).toBe(60)
  })

  it('远程职业取 projectile.maxRange', () => {
    expect(attackRangeOf('yinyangshi')).toBe(224)
    expect(attackRangeOf('xianshushi')).toBe(208)
  })

  it('与 CLASSES 表里的字段是同一个数，没有第二份真相', () => {
    const j = CLASSES.jianshi.attack
    if (j.kind !== 'targeted') throw new Error('剑侍普攻应为 targeted')
    expect(attackRangeOf('jianshi')).toBe(j.range)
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
    expect(CLASSES.haojie.maxHp).toBeGreaterThan(CLASSES.jianshi.maxHp)
    expect(CLASSES.haojie.atk).toBeGreaterThan(CLASSES.jianshi.atk)
    expect(CLASSES.haojie.attackCd).toBeGreaterThan(CLASSES.jianshi.attackCd)
    expect(CLASSES.haojie.speed).toBeLessThan(CLASSES.jianshi.speed)
  })
})
