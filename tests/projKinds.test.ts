import { describe, it, expect } from 'vitest'
import { PROJ_COLOR, PROJ_KINDS, projColorOf, projPhysicalOf } from '../shared/proj'
import { CLASSES } from '../shared/classes'
import type { ProjKind } from '../shared/types'

/** 全部用到 ProjKind 的招式：(职业, 招名, kind, 伤害类型) */
function projMoves(): { cls: string; name: string; kind: ProjKind; dmg: string }[] {
  const out: { cls: string; name: string; kind: ProjKind; dmg: string }[] = []
  for (const cfg of Object.values(CLASSES)) {
    for (const m of [cfg.attack, ...cfg.moves]) {
      if (m.spec.kind !== 'projectile') continue
      out.push({ cls: cfg.name, name: m.name, kind: m.spec.proj, dmg: m.spec.dmgType })
    }
  }
  return out
}

describe('弹道种类表', () => {
  it('PROJ_KINDS 覆盖 ProjKind 的每一个成员，一个不多一个不少', () => {
    expect(new Set(PROJ_KINDS).size).toBe(PROJ_KINDS.length)
    expect(new Set(Object.keys(PROJ_COLOR))).toEqual(new Set(PROJ_KINDS))
  })

  it('每一种都有自己的颜色，不共用', () => {
    const colors = PROJ_KINDS.map(projColorOf)
    expect(new Set(colors).size).toBe(PROJ_KINDS.length)
  })

  it('未知 kind 不产出 undefined 颜色 —— 返回类型承诺 number', () => {
    const fallback = projColorOf('unknown' as unknown as ProjKind)
    expect(typeof fallback).toBe('number')
    expect(fallback).toBeGreaterThanOrEqual(0)
    expect(Number.isFinite(fallback)).toBe(true)
    // 原型链上的键不能被当成颜色：PROJ_COLOR 继承了 Object.prototype.toString
    expect(typeof projColorOf('toString' as unknown as ProjKind)).toBe('number')
    expect(projColorOf('toString' as unknown as ProjKind)).toBe(0xffffff)
    expect(projColorOf('__proto__' as unknown as ProjKind)).toBe(0xffffff)
    // 未知 kind 不能被误判为物理弹丸
    expect(projPhysicalOf('unknown' as unknown as ProjKind)).toBe(false)
  })

  it('原型链上的键不算一种 kind —— 不把 Object.prototype 当颜色', () => {
    const fallback = projColorOf('__proto__' as unknown as ProjKind)
    expect(typeof fallback).toBe('number')
    expect(fallback).toBe(0xffffff)
  })

  it('招式表里出现的每一种 kind 都在表里认得出来', () => {
    for (const m of projMoves()) {
      expect(PROJ_KINDS, `${m.cls}·${m.name}`).toContain(m.kind)
    }
  })

  /**
   * **物理 / 法术的分类必须和招式的 dmgType 一致。**
   * 这一条是画法层与规则层唯一会对不上的地方：物理弹丸不带辉光、不画出膛闪光
   * （弓不会闪），法术弹丸反之。分错的后果是「一支箭套着比它本体还大的光晕，
   * 箭被自己的光吃掉」——那正是加 projPhysical 时修的那个 bug。
   */
  it('物理弹丸的招式一定是物理伤害，法术弹丸一定是法术伤害', () => {
    for (const m of projMoves()) {
      expect(projPhysicalOf(m.kind), `${m.cls}·${m.name}（${m.kind}）`)
        .toBe(m.dmg === 'phys')
    }
  })

  /**
   * 一种 kind 只该属于一个职业。跨职业共用会让两个职业的远程招式在画面上
   * 分不出是谁放的 —— 而混战里「那一发是谁的」是要读出来的信息。
   */
  it('一种弹丸只属于一个职业', () => {
    const owner = new Map<string, string>()
    for (const m of projMoves()) {
      const had = owner.get(m.kind)
      expect(had === undefined || had === m.cls, `${m.kind}: ${had} 与 ${m.cls}`).toBe(true)
      owner.set(m.kind, m.cls)
    }
  })

  /**
   * 名字里写着什么，画的就该是什么。这三招原来复用别的画法，
   * 而复用的那个和名字直接冲突 ——
   *   寒冰刺 画成水滴、金蛇狂舞 画成火球、旋风箭 画成普通白羽箭
   */
  it('名字点明了形态的三招各有自己的弹丸', () => {
    const byName = new Map(projMoves().map((m) => [m.name, m.kind]))
    expect(byName.get('寒冰刺')).toBe('hanbing')
    expect(byName.get('金蛇狂舞')).toBe('jinshe')
    expect(byName.get('旋风箭')).toBe('xuanfeng')
    // 而普攻那几发仍然各用各的老画法，没有被顺手改掉
    expect(byName.get('炽炎袭')).toBe('chiyanxi')
    expect(byName.get('白羽箭')).toBe('baiyujian')
    expect(byName.get('水瀑')).toBe('shuipu')
    expect(byName.get('铃鸣')).toBe('lingming')
  })
})
