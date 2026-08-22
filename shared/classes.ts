import { attackCdOf, attrsOf, maxHpOf, powerOf, type DmgType } from './attrs'
import { scaleOfficial, type StatusApply } from './status'
import type { ClassId, ItemId, ProjKind } from './types'

/**
 * 8 种判定原型。dmgMul 一律是「伤害倍率」，实际伤害 =
 * round(powerOf(attrs, dmgType) * dmgMul)。
 *
 * **dmgType 挂在招式上而不是职业上**：吃武力还是吃智力是招式本身的性质
 * （箭阵射的是箭所以是物理，铃鸣是法铃音波所以是法术），职业只是恰好
 * 目前六个都不混搭。两个治疗原型没有 dmgType —— 治疗量不吃属性。
 *
 * **异常一律走 `applies`**。原来是 targeted 上一个 `stun?`、projectile 与
 * line_aoe 上各一个 `slow`，三处分散且只能表达「多少秒」不能表达强度。
 * 现在「哪一招挂什么异常」只有 applies 这一处出处，第 2 轮每条官方招式
 * 就是「一个判定原型 + 一张 applies 表」，加内容不用碰引擎。
 */
export type AttackSpec =
  | { kind: 'targeted'; range: number; dmgMul: number; dmgType: DmgType; applies?: StatusApply[] }
  | { kind: 'self_aoe'; radius: number; dmgMul: number; dmgType: DmgType; knockback: number }
  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; dmgType: DmgType; maxRange: number; applies?: StatusApply[] }
  | { kind: 'ground_aoe'; castTime: number; range: number; radius: number; dmgMul: number; dmgType: DmgType }
  | { kind: 'ally_area'; radius: number; heal: number }
  /**
   * 己方单体 buff。仙术士「真元入体」用的原型——官方原文
   * 「仙术士5级招式，令己方**单体**处于**再生**状态，每 3 秒生命值回复 70 点」。
   * 注意是**单体**且**持续**，不是群体瞬回（demo 之前做错了，见 reference 3.7 节）。
   *
   * 原来叫 `ally_regen` 且自带 `{interval, amount, duration}` 三个字段。
   * 拆开的理由：`interval` 是「再生」这个**状态**的性质而不是招式的性质；
   * `amount` 是不同招式给的强度（官方的追魂就是同名不同强：−80/−150/−20）。
   * 所以两者分别归到状态目录与实例的 mag 上，这里只留挑目标的 range 与 applies。
   */
  | { kind: 'ally_buff'; range: number; applies: StatusApply[] }
  /**
   * 前方线形群攻。唤灵「灵脉结络」用的原型——官方原文「可同时前方对多个
   * 目标造成伤害，并降低移动速度」。range 是线长，width 是线宽。
   * 与 ground_aoe 的区别：不落点、不蓄气，方向由点击决定，打的是一条带子。
   */
  | { kind: 'line_aoe'; range: number; width: number; dmgMul: number; dmgType: DmgType; applies?: StatusApply[] }
  /**
   * 阵法：往地上放一块会自己攻击附近敌人的场域。游侠「箭阵」用的原型——
   * 官方原文「阵法：可自动攻击附近敌人的阵法（召唤其他阵法会让该阵法消失）」。
   * range 是放置距离，radius 是场域半径，interval 是自动攻击间隔，duration 是存活时长。
   * 官方不公布阵法类技能的攻击距离，所以 range 借用同为 1 级的白羽箭那个 330×0.8。
   */
  | { kind: 'arrow_field'; range: number; radius: number; dmgMul: number; dmgType: DmgType; interval: number; duration: number }
  /**
   * 己方单体**瞬间**回复。仙术士回春术（官方回复力 125 → 31）与
   * 续命诀（350 → 88）用。挑射程内离自己最近的一个己方目标（含自己），
   * 与 ally_buff 同一套挑法。
   *
   * 与 ally_area 的区别：那个是群体瞬回，官方对应 40 级天降甘霖，本 demo 不实现。
   */
  | { kind: 'ally_heal'; range: number; heal: number }
  /**
   * 清除范围内己方的全部**不利**状态。仙术士 25 级太极清灵术用——
   * 官方原文「为本屏范围内己方清除不利异常状态」。
   * 「不利」查 StatusDef.harmful，那个字段是第 1 轮为这一招埋的。
   */
  | { kind: 'dispel'; radius: number }
  /**
   * 陷阱阵法：放在地上，敌人触碰即挂上 applies 里的状态，**阵法立刻消失**
   * （官方游侠旋箭阵原文）。与 arrow_field 的区别是「触碰即消耗」而不是
   * 「按 interval 自动攻击」。
   *
   * **不带伤害**：官方只写「眩晕」，没写伤害。所以没有 dmgMul / dmgType。
   * 用 applies 而不是一个 stun 字段，是为了和别的原型同构 ——
   * 第 1 轮已经把「哪一招挂什么异常」统一到 applies 上了。
   */
  | { kind: 'trap_field'; range: number; radius: number; applies: StatusApply[]; duration: number }

/**
 * 职业配置。**maxHp / atk / attackCd 三个字段已经不在这里了**——
 * 它们改由 shared/attrs.ts 的四条属性派生（`maxHpFor` / `powerFor` /
 * `attackCdFor`），留在这里就成了第二份出处。
 *
 * speed 留下：一条属性给不出移速与攻速两个互相冲突的序，推导见
 * docs/superpowers/specs/2026-08-21-character-menu-attributes-design.md 第 2.2 节。
 */
export interface ClassConfig {
  id: ClassId
  name: string
  speed: number
  skillCd: number
  attackName: string
  skillName: string
  attack: AttackSpec
  skill: AttackSpec
  manual: ItemId
  /** 渲染用主色，Task 18 接入素材前用色块，接入后作为 tint */
  tint: number
}

/**
 * 攻击距离一律 = 《QQ三国》官网资料站公布的数值 × 0.8。
 * 这张表在俯视角转向中**原样保留**，只是语义从「命中盒尺寸」变成「射程半径」：
 *
 *   招式                  原型         官方   ×0.8   落在
 *   横剑击                targeted      75     60    range
 *   剑荡八荒（群攻）      self_aoe      75     60    radius
 *   斧击（开山斧）        targeted      75     60    range
 *   霸王斧                targeted      75     60    range
 *   炽炎袭                projectile   280    224    maxRange
 *   狂炎涌（群攻/蓄气）   ground_aoe   280    224    range
 *   寒冰刺                projectile   260    208    maxRange
 *   水瀑                  projectile   210    168    maxRange
 *   真元入体              ally_buff    未公布  208   range（借回春术那一档）
 *   铃鸣                  projectile   240    192    maxRange
 *   灵脉结络（前方群攻）  line_aoe     260    208    range
 *   白羽箭                projectile   330    264    maxRange
 *   箭阵（阵法）          arrow_field  未公布  264   range（借白羽箭的档）
 *
 * 官方只公布「攻击距离」，不公布群攻的作用半径，所以 ground_aoe.radius 保持 80。
 *
 * 锁定制下 targeted 没有「盒的宽高」这两个自由度了，官方 75 直接落在 range 上，
 * 一个约束一个未知数，不用再拆近边远边。代价是横版时代靠 height 52 vs 44
 * 表达的「豪杰斧头扫得更高」消失了——职业差异只剩数值面，
 * 这一点由 tests/combat.test.ts 的「锁定制下的职业差异」钉住。
 *
 * 这张表是特效的唯一数据源：client/render/Effects.ts 的几何全部现算自这里。
 * 数值与官方表的对应关系由 tests/classes.test.ts 逐条断言，别手改单边。
 */
export const CLASSES: Record<ClassId, ClassConfig> = {
  jianshi: {
    id: 'jianshi', name: '剑侍',
    speed: 220, skillCd: 6,
    attackName: '横剑击', skillName: '剑荡八荒',
    attack: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys' },
    skill: { kind: 'self_aoe', radius: 60, dmgMul: 1.8, dmgType: 'phys', knockback: 180 },
    manual: 'mj_jiandangbahuang',
    tint: 0x4f9dff,
  },
  haojie: {
    id: 'haojie', name: '豪杰',
    // skillCd 18 是官方明写的数：「霸王斧，豪杰1级招式，攻击距离75，
    // **招式使用时间间隔18秒**」。demo 原来写 8，属于还原错误（reference 3.7 节第 1 条）。
    speed: 180, skillCd: 18,
    // 官方名是「开山斧」，demo 原来写的「斧击」不是官方叫法
    attackName: '开山斧', skillName: '霸王斧',
    attack: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys' },
    // 昏迷 2 秒。官方原文「令目标进入昏迷状态（无法行动及回避攻击）」，
    // 秒数是 demo 自创——官方给了 CD（18 秒）但没给昏迷时长
    skill: {
      kind: 'targeted', range: 60, dmgMul: 1.6, dmgType: 'phys',
      applies: [{ id: 'hunmi', duration: 2 }],
    },
    manual: 'mj_bawangfu',
    tint: 0xd9772f,
  },
  yinyangshi: {
    id: 'yinyangshi', name: '阴阳士',
    speed: 200, skillCd: 7,
    attackName: '炽炎袭', skillName: '狂炎涌',
    // 官方给炽炎袭带了追魂 DoT（「令目标进入追魂状态，每 3 秒生命值降低 20 点」），
    // demo 一直没实现，这一轮补上。20 ÷ STATUS_SCALE = 5。
    // duration 官方未公布，9 秒（3 跳）是 demo 自创
    attack: {
      kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
      dmgMul: 1.0, dmgType: 'magic', maxRange: 224,
      applies: [{ id: 'zhuihun', duration: 9, mag: scaleOfficial(20) }],
    },
    skill: { kind: 'ground_aoe', castTime: 0.6, range: 224, radius: 80, dmgMul: 2.2, dmgType: 'magic' },
    manual: 'mj_kuangyanyong',
    tint: 0xb45cf2,
  },
  xianshushi: {
    id: 'xianshushi', name: '仙术士',
    speed: 200, skillCd: 10,
    // 普攻改成官方真正的 1 级基础攻击「水瀑，攻击距离210」。
    // 原来用的寒冰刺是 **15 级**招式，而且官方写「需要较长的蓄气时间」，
    // 当无蓄气普攻用是双重错误（reference 3.7 节第 2 条）。
    // 官方也没给水瀑或寒冰刺挂减速，所以原来那个 slow: 1.5 是 demo 自己加的，去掉。
    attackName: '水瀑', skillName: '真元入体',
    attack: { kind: 'projectile', proj: 'shuipu', speed: 380, radius: 10, dmgMul: 1.0, dmgType: 'magic', maxRange: 168 },
    // 真元入体：官方「令己方**单体**处于**再生**状态，每 3 秒回复 70 点」。
    // 原来做成半径 168 的群体瞬回 60，方向就错了（reference 3.7 节第 3 条）。
    // 官方真正的群疗是 40 级的天降甘霖（范围 420、回复力 280），本 demo 不实现。
    //
    // 两个数是 demo 自己定的，原因写在这儿：
    //   range 208 —— 官方**没公布**真元入体的距离，借同为低级治疗的
    //                回春术那一档（回复距离 260 × 0.8）
    //   mag 18    —— 官方的 70 是按原作几千点血量的尺度定的，
    //                demo 的角色只有 90~160 血，直接搬会一跳回满。
    //                18 × 4 跳 = 72，与原来那个瞬回 60 大致等价。
    //                **STATUS_SCALE = 4 就是从这一条反解出来的**：70÷4=17.5→18
    skill: {
      kind: 'ally_buff', range: 208,
      applies: [{ id: 'zaisheng', duration: 12, mag: 18 }],
    },
    manual: 'mj_zhenyuanruti',
    tint: 0x3fd6a8,
  },
  huanling: {
    id: 'huanling', name: '唤灵',
    // 官方从不公布各职业的初始属性点（资料站《人物属性》页只说「系统根据职业
    // 特色固定分配」），所以属性值是 demo 自创的平衡值，不是还原值。
    // 有官方依据的只有两条定性结论，都落在 ATTRS_BASE.huanling 里了：
    //   「防御能力更高」→ 体质 14（派生 110 血），高于阴阳士 10 与仙术士 12
    //   「可以快速地释放技能」→ 敏捷 7（派生 0.4s），比另外两个法系的 5 快
    speed: 200, skillCd: 7,
    attackName: '铃鸣', skillName: '灵脉结络',
    // 铃鸣：官方 1 级技能，距离 240，单体。法铃音波，做成追踪弹道
    attack: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11, dmgMul: 1.0, dmgType: 'magic', maxRange: 192 },
    // 灵脉结络：官方 5 级技能，距离 260，「前方多目标 + 降低移动速度」
    // 官方只写「降低移动速度」，没给幅度也没给时长，
    // 所以 mag 0.5（−50 档）与 duration 2 都是 demo 自创
    skill: {
      kind: 'line_aoe', range: 208, width: 76, dmgMul: 1.5, dmgType: 'magic',
      applies: [{ id: 'jiansu', duration: 2, mag: 0.5 }],
    },
    manual: 'mj_lingmaijieluo',
    // 官方技能诗里唤灵的主色是金：「流金四海焕辉光」「百阳乾照生激电」
    tint: 0xf0c94b,
  },
  youxia: {
    id: 'youxia', name: '游侠',
    // 同样是 demo 自创的平衡值。有官方依据的只有「弓弩远程物理、射程几乎全 330」
    // ——最远的射程配最脆的身板，这是远程物理该有的取舍。
    speed: 210, skillCd: 12,
    attackName: '白羽箭', skillName: '箭阵',
    // 白羽箭：官方 1 级招式，距离 330 → ×0.8 = 264，全游戏最远
    attack: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9, dmgMul: 1.0, dmgType: 'phys', maxRange: 264 },
    // 箭阵：官方 1 级招式，「可自动攻击附近敌人的阵法」。射的是箭，所以是物理
    skill: { kind: 'arrow_field', range: 264, radius: 110, dmgMul: 0.7, dmgType: 'phys', interval: 0.8, duration: 8 },
    manual: 'mj_jianzhen',
    // 官方背景把黄忠、赵云、太史慈列为游侠一脉，取素白羽箭的白配弓木的褐
    tint: 0xcfd8c4,
  },
}

export const CLASS_IDS: ClassId[] = ['jianshi', 'haojie', 'yinyangshi', 'xianshushi', 'huanling', 'youxia']

export function isClassId(v: unknown): v is ClassId {
  return typeof v === 'string' && (CLASS_IDS as string[]).includes(v)
}

export function manualFor(cls: ClassId): ItemId {
  return CLASSES[cls].manual
}

export function classOfManual(item: ItemId): ClassId | null {
  for (const id of CLASS_IDS) {
    if (CLASSES[id].manual === item) return id
  }
  return null
}

/** 一次出招的最终伤害。第一个参数是 powerOf 算出的伤害基数（武力或智力） */
export function damageOf(atk: number, dmgMul: number): number {
  return Math.round(atk * dmgMul)
}

/**
 * 以下三个是「(职业, 等级) → 派生值」的便捷入口。属性层的公式全在
 * shared/attrs.ts，这里只是把 attrsOf 与派生函数串起来，省得每个调用点
 * 都写两层。**属性不进协议**，两端都靠这三个函数从 level 现算。
 */

/** 该职业该等级的生命上限 */
export function maxHpFor(cls: ClassId, level: number): number {
  return maxHpOf(attrsOf(cls, level))
}

/** 该职业该等级的攻速间隔（秒）。stepPlayer 的 ctx.attackCd 用它 */
export function attackCdFor(cls: ClassId, level: number): number {
  return attackCdOf(attrsOf(cls, level))
}

/** 该职业该等级的物理或法术伤害基数 */
export function powerFor(cls: ClassId, level: number, t: DmgType): number {
  return powerOf(attrsOf(cls, level), t)
}

/** 该职业技能的蓄气时间，无蓄气返回 0 */
export function castTimeOf(cls: ClassId): number {
  const s = CLASSES[cls].skill
  return s.kind === 'ground_aoe' ? s.castTime : 0
}

/**
 * 普攻射程。锁定制下 stepPlayer 靠它判断「走到位了没有」。
 * targeted 取 range，projectile 取 maxRange——两者语义都是「圆心距上限」。
 * 不给 AttackSpec 加统一的 range 字段：那会牵动 Effects.ts 与四处测试，
 * 而这个函数已经够用。
 */
export function attackRangeOf(cls: ClassId): number {
  const a = CLASSES[cls].attack
  if (a.kind === 'targeted') return a.range
  if (a.kind === 'projectile') return a.maxRange
  return 0
}
