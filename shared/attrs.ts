import type { ClassId } from './types'

/**
 * 四条基础属性。武力 / 智力 两个名字**有官方依据**——从官方技能文本反推：
 * 神工鬼斧「昏迷 + 衰弱（武力智力 −5）」、百川激铃「虚弱（全属性 −3）」。
 * 体质 / 敏捷 **无官方出处，是 demo 自创的**，出处就是
 * docs/superpowers/specs/2026-08-21-character-menu-attributes-design.md。
 *
 * 官方《人物属性》页只公布了一条规则：「每个职业的初始属性都是系统根据职业
 * 特色固定分配的……玩家不能进行相关操作」，**没有任何职业的点数表**
 * （见 reference 文档第 4 节）。所以下面那两张表**全部是从转向前
 * shared/classes.ts 里的 maxHp / atk / attackCd 反解出来的**，不是新造的平衡值。
 */
export interface Attrs {
  wuli: number
  zhili: number
  tizhi: number
  minjie: number
}

/** 四条全零。装备加成的累加起点，也是「什么都没穿」的返回值 */
export const ZERO_ATTRS: Attrs = { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }

/** 逐条相加。等级属性 + 装备加成走这一条，两处相加的写法不重复 */
export function sumAttrs(a: Attrs, b: Attrs): Attrs {
  const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
  const x = (a && typeof a === 'object') ? (a as unknown as Record<string, unknown>) : {}
  const y = (b && typeof b === 'object') ? (b as unknown as Record<string, unknown>) : {}
  return {
    wuli: num(x.wuli) + num(y.wuli),
    zhili: num(x.zhili) + num(y.zhili),
    tizhi: num(x.tizhi) + num(y.tizhi),
    minjie: num(x.minjie) + num(y.minjie),
  }
}

/** 伤害类型。**招式自己带，不是职业带** —— 见 AttackSpec.dmgType */
export type DmgType = 'phys' | 'magic'

/**
 * 派生系数。**一律先做整数运算再除**，和 shared/pathfind.ts 那套「整数化」
 * 同一个理由：`(75 - 8 * 5) / 100` 与字面量 `0.35` 是同一个 double
 * （IEEE 除法正确舍入），而 `0.75 - 8 * 0.05` 会得到 0.35000000000000003，
 * 攻速就和转向前差出一个最低位了。
 */
const HP_BASE = 40
const HP_PER_TIZHI = 5
const CD_BASE_CENTI = 75
const CD_PER_MINJIE_CENTI = 5
/**
 * 攻速间隔的下限（厘秒）。
 *
 * 原公式 `(75 − 敏捷×5)/100` 没有下界：敏捷 15 就是 0，再高是负数。
 * 装备之前敏捷最高是豪杰的 3、剑侍的 8，**永远够不着 15**，所以没人踩到。
 * 配饰能加敏捷之后这条路就通了，而 attackCd 归零意味着普攻每个子步都能出手
 * —— 一秒 60 下。12 厘秒 ≈ 每秒 8 下，比最快的职业还快一倍，够用了。
 */
const CD_MIN_CENTI = 12

/** 生命上限 = 40 + 体质 × 5 */
export function maxHpOf(a: Attrs): number {
  const tizhi = (a && typeof a === 'object')
    ? (a as unknown as Record<string, unknown>).tizhi
    : 0
  const v = typeof tizhi === 'number' && Number.isFinite(tizhi) ? tizhi : 0
  return HP_BASE + v * HP_PER_TIZHI
}

/** 攻速间隔（秒）= (75 − 敏捷 × 5) / 100，不低于 CD_MIN_CENTI */
export function attackCdOf(a: Attrs): number {
  const minjie = (a && typeof a === 'object')
    ? (a as unknown as Record<string, unknown>).minjie
    : 0
  const v = typeof minjie === 'number' && Number.isFinite(minjie) ? minjie : 0
  return Math.max(CD_MIN_CENTI, CD_BASE_CENTI - v * CD_PER_MINJIE_CENTI) / 100
}

/** 一次出招的伤害基数：物理招式吃武力，法术招式吃智力 */
export function powerOf(a: Attrs, t: DmgType): number {
  const key = t === 'phys' ? 'wuli' : 'zhili'
  const raw = (a && typeof a === 'object')
    ? (a as unknown as Record<string, unknown>)[key]
    : 0
  const v = typeof raw === 'number' && Number.isFinite(raw) ? raw : 0
  return v
}

/**
 * 1 级属性向量。反解自转向前的常数，六职业全部落在整数上：
 *
 *   职业     武力 智力 体质 敏捷   校验
 *   剑侍      12   0   16   8    40+80=120 · 12 · (75−40)/100=0.35
 *   豪杰      15   0   24   3    160 · 15 · 0.60
 *   阴阳士     0  10   10   5    90 · 10 · 0.50
 *   仙术士     0   8   12   5    100 · 8 · 0.50
 *   唤灵       0   9   14   7    110 · 9 · 0.40
 *   游侠      13   0   11   4    95 · 13 · 0.55
 *
 * **非主属性写 0 是有意的**：给剑侍编一个非零智力，等于造一个既无官方出处、
 * 又不参与任何结算的摆设数字——正是删掉 ProjKind.hanbingci 时反对的那种东西。
 * 人物页把这个 0 渲染成「本职业无法术招式」，读起来就不是缺数据而是不吃这条。
 *
 * 移速不在这张表里：一条属性给不出移速与攻速两个互相冲突的序
 * （唤灵与阴阳士移速相同但攻速差一档，游侠移速更高攻速反而更慢），
 * 所以 speed 留在 CLASSES 当职业常数。推导见设计文档第 2.2 节。
 */
export const ATTRS_BASE: Record<ClassId, Attrs> = {
  jianshi: { wuli: 12, zhili: 0, tizhi: 16, minjie: 8 },
  haojie: { wuli: 15, zhili: 0, tizhi: 24, minjie: 3 },
  yinyangshi: { wuli: 0, zhili: 10, tizhi: 10, minjie: 5 },
  xianshushi: { wuli: 0, zhili: 8, tizhi: 12, minjie: 5 },
  huanling: { wuli: 0, zhili: 9, tizhi: 14, minjie: 7 },
  youxia: { wuli: 13, zhili: 0, tizhi: 11, minjie: 4 },
}

/**
 * 每级成长。主属性 +3 精确复现转向前的 LEVELUP_ATK_GAIN = 3；
 * 体质 +4 乘上 HP_PER_TIZHI = 5 正好是 LEVELUP_HP_GAIN = 20。
 *
 * **敏捷 +0 是有意的**：转向前升级不涨攻速，给它成长就是一次有意的攻速膨胀，
 * 需要重新验收六个职业的手感，不在本次范围内。
 */
export const ATTRS_GROWTH: Record<ClassId, Attrs> = {
  jianshi: { wuli: 3, zhili: 0, tizhi: 4, minjie: 0 },
  haojie: { wuli: 3, zhili: 0, tizhi: 4, minjie: 0 },
  yinyangshi: { wuli: 0, zhili: 3, tizhi: 4, minjie: 0 },
  xianshushi: { wuli: 0, zhili: 3, tizhi: 4, minjie: 0 },
  huanling: { wuli: 0, zhili: 3, tizhi: 4, minjie: 0 },
  youxia: { wuli: 3, zhili: 0, tizhi: 4, minjie: 0 },
}

/**
 * 属性模板是只读的。模块级可变表会被任意调用方顺手改掉，改一次全员派生
 * 都跟错 —— 冻结到嵌套的每职业向量为止，`attrsOf` 每次返回的副本不受影响。
 */
for (const v of Object.values(ATTRS_BASE)) Object.freeze(v)
Object.freeze(ATTRS_BASE)
for (const v of Object.values(ATTRS_GROWTH)) Object.freeze(v)
Object.freeze(ATTRS_GROWTH)
Object.freeze(ZERO_ATTRS)

/** 该职业吃哪条主属性。人物页与技能页据此决定怎么标注那条 0 */
export function mainAttrOf(cls: ClassId): 'wuli' | 'zhili' {
  if (typeof cls !== 'string' || !Object.prototype.hasOwnProperty.call(ATTRS_BASE, cls)) {
    return 'zhili'
  }
  return ATTRS_BASE[cls as ClassId].wuli > 0 ? 'wuli' : 'zhili'
}

/**
 * 某职业某等级的四条属性。纯函数、只吃 (cls, level)，所以
 * **属性不进协议**：level 已经在 PlayerNet 里，两端各自算必然同值。
 * 这和「路径不进协议」是同一个论证（见 README「架构一句话」）。
 */
export function attrsOf(cls: ClassId, level: number): Attrs {
  if (typeof cls !== 'string' || !Object.prototype.hasOwnProperty.call(ATTRS_BASE, cls)) {
    return { ...ZERO_ATTRS }
  }
  const b = ATTRS_BASE[cls as ClassId]
  const g = ATTRS_GROWTH[cls as ClassId]
  // 1 级是起点，更低的等级（存档被改坏、或调用方算错）夹回 1 级而不是负成长
  // 非有限等级（NaN / ±Infinity）同样退回 1 级：Math.floor(NaN) 是 NaN，
  // 不做这一步的话 Math.max(0, NaN) 还是 NaN，四条属性会一起烂掉
  const lv = Number.isFinite(level) ? level : 1
  const n = Math.max(0, Math.floor(lv) - 1)
  return {
    wuli: b.wuli + g.wuli * n,
    zhili: b.zhili + g.zhili * n,
    tizhi: b.tizhi + g.tizhi * n,
    minjie: b.minjie + g.minjie * n,
  }
}
