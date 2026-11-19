import { describe, it, expect } from 'vitest'
import { castHint, describeSpec, nextUnlockOf } from '../client/ui/skillInfo'
import { CLASSES, CLASS_IDS } from '../shared/classes'
import type { ClassId } from '../shared/types'

/**
 * `OFFICIAL_MOVE` 第 2 轮删掉了 —— 官方级别与距离并进了 `MoveDef.official`，
 * 一招一份，守卫在 tests/moves.test.ts（「射程 = 官方 ×0.8」「official.level 与
 * level 互相印证」）。这个文件只测 describeSpec 本身：**几何数字现算自 spec，
 * 不写死**。
 */

/** 该职业普攻 + 全部技能的 spec */
function specsOf(id: typeof CLASS_IDS[number]) {
  return [CLASSES[id].attack, ...CLASSES[id].moves].map((m) => m.spec)
}

describe('招式说明', () => {
  it('每一招都有中文原型名与带数字的射程', () => {
    for (const id of CLASS_IDS) {
      for (const spec of specsOf(id)) {
        const d = describeSpec(spec)
        expect(d.proto.length, id).toBeGreaterThan(0)
        expect(d.range, `${id} ${spec.kind}`).toMatch(/\d/)
      }
    }
  })

  it('51 招 + 6 普攻用到 15 种原型', () => {
    const seen = new Set<string>()
    for (const id of CLASS_IDS) for (const spec of specsOf(id)) seen.add(spec.kind)
    expect(seen.has('ally_area')).toBe(true)
    expect(seen.has('guard_field')).toBe(true)
    expect(seen.has('burn_field')).toBe(true)
    expect(seen.has('rain_field')).toBe(true)
    expect(seen.size).toBe(15)
  })

  it('射程数字现算自 spec，不写死', () => {
    // 白羽箭 maxRange 264，全场最远
    expect(describeSpec(CLASSES.youxia.attack.spec).range).toContain('264')
    // 剑荡八荒是自身圆，半径 60
    expect(describeSpec(CLASSES.jianshi.moves[6].spec).range).toContain('60')
    // 狂炎涌：射程 224、半径 80，两个数都该出现
    const kuang = describeSpec(CLASSES.yinyangshi.moves[1].spec).range
    expect(kuang).toContain('224')
    expect(kuang).toContain('80')
    // 金蛇狂舞 330 × 0.8 = 264，法系最远
    expect(describeSpec(CLASSES.yinyangshi.moves[6].spec).range).toContain('264')
  })

  it('状态、击退、阵法时长都进了 extra', () => {
    expect(describeSpec(CLASSES.haojie.moves[0].spec).extra.join()).toContain('昏迷')
    expect(describeSpec(CLASSES.huanling.moves.find((m) => m.name === '灵脉结络')!.spec).extra.join()).toContain('减速')
    expect(describeSpec(CLASSES.jianshi.moves[6].spec).extra.join()).toContain('击退')
    expect(describeSpec(CLASSES.jianshi.moves[0].spec).extra.join()).toContain('追魂')
    expect(describeSpec(CLASSES.youxia.moves[0].spec).extra.join()).toContain('秒')
  })

  it('可叠状态把官方的层数上限写进说明 —— 旋风箭的 10 层不能只躺在 README 里', () => {
    const xuan = describeSpec(CLASSES.youxia.moves.find((m) => m.name === '旋风箭')!.spec).extra.join()
    expect(xuan).toContain('追魂风箭')
    expect(xuan).toContain('10 层')
    // 不可叠的状态不该凭空多出「层」这个字
    const buwang = describeSpec(CLASSES.haojie.moves[0].spec).extra.join()
    expect(buwang).not.toContain('层')
  })

  it('单体治疗说明要写清挑谁 —— 满血奶妈给自己加血的旧行为已经改了', () => {
    const healer = describeSpec(CLASSES.xianshushi.moves.find((m) => m.name === '回春术')!.spec)
    expect(healer.proto).toContain('瞬回')
    expect(healer.extra.join()).toContain('生命最少')
  })

  it('三个新原型都有说明', () => {
    // 回春术（ally_heal）、太极清灵术（dispel）、旋箭阵（trap_field）
    expect(describeSpec(CLASSES.xianshushi.moves.find((m) => m.name === '回春术')!.spec).proto).toContain('瞬回')
    expect(describeSpec(CLASSES.xianshushi.moves.find((m) => m.name === '太极清灵术')!.spec).proto).toContain('清除')
    const xuan = describeSpec(CLASSES.youxia.moves.find((m) => m.name === '旋箭阵')!.spec)
    expect(xuan.proto).toContain('陷阱')
    expect(xuan.extra.join()).toContain('眩晕')
  })

  it('applies 里混进状态目录里没有的 id 时跳过它 —— 技能页不能白屏', () => {
    const spec = {
      kind: 'targeted', range: 120,
      applies: [
        { id: '__future__', duration: 3, mag: 5 },
        { id: 'jiansu', duration: 2, mag: 0.5 },
      ],
    } as unknown as Parameters<typeof describeSpec>[0]
    expect(() => describeSpec(spec)).not.toThrow()
    // 已知的照常用，陌生的那条不出现也不许挣占位
    expect(describeSpec(spec).extra.join()).toContain('减速')
  })

  it('蓄气提示说清代价：期间不能移动，被打断整条丢失', () => {
    const hint = castHint(CLASSES.yinyangshi.moves[1])
    expect(hint).not.toBeNull()
    expect(hint).toContain('不能移动')
    expect(hint).toContain('打断')
    expect(castHint(CLASSES.jianshi.moves[0])).toBeNull()
  })

  it('蓄气不在 describeSpec 里 —— 它搬到 MoveDef.castTime 了', () => {
    // 蓄气是招式的性质不是判定形状的性质，所以菜单那边单独列一行
    expect(describeSpec(CLASSES.yinyangshi.moves[1].spec).extra.join()).not.toContain('蓄气')
    expect(CLASSES.yinyangshi.moves[1].castTime).toBeGreaterThan(0)
  })
})

describe('nextUnlockOf', () => {
  it('下一招取自职业表按等级升序的槽位 —— 剑侍 1 级之后是第 3 格 5 级招', () => {
    const n = nextUnlockOf('jianshi', 1)
    expect(n).not.toBeNull()
    expect(n!.slot).toBe(3)
    expect(n!.level).toBe(5)
    expect(n!.name).toBe(CLASSES.jianshi.moves[2].name)
  })

  it('满级与坏等级返回 null，不报一个不存在的下一招', () => {
    expect(nextUnlockOf('jianshi', 25)).toBeNull()
    expect(nextUnlockOf('jianshi', NaN)).toBeNull()
    expect(nextUnlockOf('jianshi', -3)).toBeNull()
  })

  it('未知职业返回 null —— 快照职业比本地表新时不能让技能页抛错', () => {
    expect(nextUnlockOf('nope' as unknown as ClassId, 1)).toBeNull()
    expect(nextUnlockOf('toString' as unknown as ClassId, 1)).toBeNull()
  })
})
