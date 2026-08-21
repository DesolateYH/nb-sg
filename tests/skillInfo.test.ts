import { describe, it, expect } from 'vitest'
import { OFFICIAL_MOVE, describeSpec } from '../client/ui/skillInfo'
import { CLASSES, CLASS_IDS } from '../shared/classes'

describe('招式说明', () => {
  it('当前用到的 7 种原型每种都有中文说明与射程数字', () => {
    const seen = new Set<string>()
    for (const id of CLASS_IDS) {
      for (const spec of [CLASSES[id].attack, CLASSES[id].skill]) {
        const d = describeSpec(spec)
        expect(d.proto.length).toBeGreaterThan(0)
        expect(d.range).toMatch(/\d/)
        seen.add(spec.kind)
      }
    }
    // ally_area 没人用（真元入体是单体再生，不是群体瞬回）
    expect(seen.size).toBe(7)
    expect(seen.has('ally_area')).toBe(false)
  })

  it('射程数字现算自 spec，不写死', () => {
    // 白羽箭 maxRange 264，全场最远
    expect(describeSpec(CLASSES.youxia.attack).range).toContain('264')
    // 剑荡八荒是自身圆，半径 60
    expect(describeSpec(CLASSES.jianshi.skill).range).toContain('60')
    // 狂炎涌：射程 224、半径 80，两个数都该出现
    const kuang = describeSpec(CLASSES.yinyangshi.skill).range
    expect(kuang).toContain('224')
    expect(kuang).toContain('80')
  })

  it('霸王斧的昏迷、灵脉结络的减速、剑荡八荒的击退都进了 extra', () => {
    expect(describeSpec(CLASSES.haojie.skill).extra.join()).toContain('昏迷')
    expect(describeSpec(CLASSES.huanling.skill).extra.join()).toContain('减速')
    expect(describeSpec(CLASSES.jianshi.skill).extra.join()).toContain('击退')
  })

  it('蓄气、阵法存活时长、再生间隔这些原型特有的数也进 extra', () => {
    expect(describeSpec(CLASSES.yinyangshi.skill).extra.join()).toContain('蓄气')
    expect(describeSpec(CLASSES.youxia.skill).extra.join()).toContain('秒')
    // 官方原文「每 3 秒生命值回复」，间隔 3 是官方数
    expect(describeSpec(CLASSES.xianshushi.skill).extra.join()).toContain('3')
  })

  it('官方级别表覆盖六职业的普攻与技能', () => {
    for (const id of CLASS_IDS) {
      expect(OFFICIAL_MOVE[id].attack.level).toBeGreaterThan(0)
      expect(OFFICIAL_MOVE[id].skill.level).toBeGreaterThan(0)
    }
    // 剑荡八荒是官方 25 级招式
    expect(OFFICIAL_MOVE.jianshi.skill.level).toBe(25)
    // 真元入体与箭阵的官方距离没公布
    expect(OFFICIAL_MOVE.xianshushi.skill.range).toBeNull()
    expect(OFFICIAL_MOVE.youxia.skill.range).toBeNull()
    // 白羽箭 330 是全场最远的官方数
    expect(OFFICIAL_MOVE.youxia.attack.range).toBe(330)
  })
})
