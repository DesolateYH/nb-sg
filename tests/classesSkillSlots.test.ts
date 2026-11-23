import { describe, expect, it } from 'vitest'
import { skillBarSlots } from '../client/render/skillBar'
import { CLASSES, CLASS_IDS, attackRangeOf, castTimeOf, isClassId, moveOf, skillsOf } from '../shared/classes'
import type { ClassId } from '../shared/types'

/**
 * 当前 demo 已纳入的技能，不包含普攻与尚未实现的官方招式。
 * 等级依据 docs/superpowers/reference/qq-sanguo-official-data.md §3、§3.5、§3.6；
 * 独立列出名称与门槛，避免仅验证「前缀」却漏掉提前或延后解锁。
 */
const UNLOCKS: Record<ClassId, readonly (readonly [name: string, level: number])[]> = {
  jianshi: [
    ['饮血剑舞', 1], ['回风拂柳', 1], ['剑刃噬心', 5], ['分光斩影', 10],
    ['狂雷七星剑', 15], ['慑魂一式', 20], ['剑荡八荒', 25],
  ],
  haojie: [
    ['霸王斧', 1], ['泣血斧', 1], ['祭血连环斧', 5], ['怒海狂涛', 10],
    ['神工鬼斧', 15], ['力斩千钧', 20], ['惊雷裂地', 25],
  ],
  yinyangshi: [
    ['火炎', 1], ['狂炎涌', 1], ['残阳炙', 5], ['星火坠', 10],
    ['业火焚心', 15], ['幻剑离火', 20], ['金蛇狂舞', 25],
  ],
  xianshushi: [
    ['玄冰护盾', 1], ['回春术', 1], ['真元入体', 5], ['燕行术', 10],
    ['凝神静心', 15], ['寒冰刺', 15], ['续命诀', 20], ['太极清灵术', 25], ['天降甘霖', 40],
  ],
  huanling: [['真言灵障', 1], ['灵脉结络', 5], ['流金焕铃', 10], ['铃鸣三啸', 20], ['青铃合明', 30], ['铃音琳琅', 60], ['百川激铃', 70], ['灵飞尊威', 80], ['铃引秘箓', 100], ['灵蝶翩幻梦', 140], ['罡风唤雪铃', 150]],
  youxia: [
    ['箭阵', 1], ['箭神护体', 1], ['旋风箭', 5], ['御箭阵', 10], ['飞羽弩箭', 15], ['疾如雷电', 20], ['旋箭阵', 25], ['风驰箭走', 45], ['炙火长箭', 50], ['箭无虚发', 55], ['追风逐电', 60], ['日月如箭', 70], ['星火长羽', 80], ['万箭穿心', 90],
  ],
}

describe('职业技能解锁与槽位一致性审计', () => {
  it('六职业在实际门槛才学会对应招式，初始多招和升级差集完整', () => {
    for (const cls of CLASS_IDS) {
      const expected = UNLOCKS[cls]
      expect(skillsOf(cls, 1).map((m) => m.name), `${cls} Lv.1`)
        .toEqual(expected.filter(([, level]) => level === 1).map(([name]) => name))

      const thresholds = new Set(expected.map(([, level]) => level).filter((level) => level > 1))
      for (const level of thresholds) {
        const before = skillsOf(cls, level - 1)
        const after = skillsOf(cls, level)
        expect(before.map((m) => m.name), `${cls} Lv.${level - 1}`)
          .toEqual(expected.filter(([, unlock]) => unlock < level).map(([name]) => name))
        expect(after.map((m) => m.name), `${cls} Lv.${level}`)
          .toEqual(expected.filter(([, unlock]) => unlock <= level).map(([name]) => name))
        // GameScene 升级提示使用这一差集，门槛前后必须准确。
        expect(after.slice(before.length).map((m) => m.name), `${cls} 新学 Lv.${level}`)
          .toEqual(expected.filter(([, unlock]) => unlock === level).map(([name]) => name))
      }
    }
  })

  it('全部门槛前后，UI 键号、锁定状态与领域槽位一致且不压缩未解锁格', () => {
    for (const cls of CLASS_IDS) {
      const expected = UNLOCKS[cls]
      // 额外列出 1~4 级，守住唤灵没有已学技能但仍显示三个预留槽位的阶段。
      const levels = new Set([1, 2, 3, 4, ...expected.flatMap(([, level]) => [level - 1, level])])
      for (const level of levels) {
        if (level < 1) continue
        const slots = skillBarSlots(cls, level, [], 0, -1)
        expect(slots.map(({ key, name, locked, unlockLevel }) => ({ key, name, locked, unlockLevel })),
          `${cls} Lv.${level}`)
          .toEqual(expected.map(([name, unlockLevel], slot) => ({
            key: String(slot + 1), name, locked: level < unlockLevel, unlockLevel,
          })))
        expect(slots.filter((s) => !s.locked).map((s) => s.name), `${cls} 已解锁 Lv.${level}`)
          .toEqual(skillsOf(cls, level).map((m) => m.name))
      }
      expected.forEach(([name, level], slot) => {
        expect(moveOf(cls, slot), `${cls} slot ${slot}`).toMatchObject({ name, level })
      })
    }
  })

  it('所有职业的非法数值槽位都查不到招式，也不能产生蓄气时间', () => {
    for (const cls of CLASS_IDS) {
      const invalidSlots = [
        -1, -0.5, 0.5, 1.5, NaN, Infinity, -Infinity,
        CLASSES[cls].moves.length, 2 ** 32, Number.MAX_SAFE_INTEGER,
      ]
      for (const slot of invalidSlots) {
        expect(moveOf(cls, slot), `${cls} slot ${slot}`).toBeNull()
        expect(castTimeOf(cls, slot), `${cls} slot ${slot}`).toBe(0)
      }
    }
  })

  it('未知职业不抛错 —— 按槽位查招式、查蓄气、查射程都应兜底', () => {
    const bogus = 'bogus' as unknown as ClassId
    expect(() => moveOf(bogus, 0)).not.toThrow()
    expect(moveOf(bogus, 0)).toBeNull()
    expect(skillsOf(bogus, 10)).toEqual([])
    expect(castTimeOf(bogus, 0)).toBe(0)
    expect(attackRangeOf(bogus)).toBe(0)
    // 原型键同样兜底，不读取 Object.prototype
    const proto = 'toString' as unknown as ClassId
    expect(moveOf(proto, 0)).toBeNull()
    expect(skillsOf(proto, 10)).toEqual([])
  })

  it('职业输入只接受六个原始字符串 id，拒绝原型键及字符串包装对象', () => {
    for (const cls of CLASS_IDS) {
      expect(isClassId(cls), cls).toBe(true)
      expect(CLASSES[cls].id, cls).toBe(cls)
    }
    for (const invalid of [
      ...Object.getOwnPropertyNames(Object.prototype), '', 'JIANSHI',
      new String('jianshi'), ['jianshi'], { id: 'jianshi' }, undefined, true,
    ]) {
      expect(isClassId(invalid)).toBe(false)
    }
  })
})
