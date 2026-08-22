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
  // ---- 第 2 轮新增，与上面的旧字段暂时并存；下一步删旧的 ----
  /** 普攻。Task 4 里改名成 attack */
  attackMove: MoveDef
  /** 技能栏，**按 level 升序** */
  moves: MoveDef[]
  /** 渲染用主色，Task 18 接入素材前用色块，接入后作为 tint */
  tint: number
}

/**
 * 六职业 1~25 级的官方招式表。出处逐条见
 * docs/superpowers/reference/qq-sanguo-official-data.md 第 3、3.5、3.6 节。
 *
 * ## 两条换算口径
 *
 * 射程一律 **官方 × 0.8**：75→60、150→120、210→168、240→192、260→208、
 * 280→224、330→264。
 * DoT 与治疗量一律 **官方 ÷ K**（K = STATUS_SCALE = 4，见 shared/status.ts）：
 * 80→20、150→38、20→5、50→13、125→31、350→88、70→18。
 *
 * ## CD 档位（demo 自创，官方只公布了 4 招）
 *
 * 官方公布过「招式使用时间间隔」的只有：霸王斧 18、神工鬼斧 12、
 * 惊雷裂地 9、狂雷七星剑 8。**这四条用官方数**，其余按下面的档位：
 *
 *   单体伤害 6 ｜ 带 DoT 7 ｜ 带缚足 8 ｜ 群攻/线形 10
 *   己方治疗 8 ｜ 己方增益 12 ｜ 阵法 12 ｜ 清除异常 20
 *
 * 挑档位而不是逐招手调，是为了「同类招式 CD 一致」这条能讲清的规则。
 * 代价：4 个现有技能被削弱了一点 —— 剑荡八荒 6→10、灵脉结络 7→10、
 * 狂炎涌 7→10、真元入体 10→12。这是知情的。
 *
 * ## 伤害倍率阶梯（demo 自创，官方从不公布倍率）
 *
 *   1 级 1.1 ｜ 5 级 1.2 ｜ 10 级 1.25 ｜ 15 级 1.5 ｜ 20 级 1.65 ｜ 25 级 1.8
 *   带 DoT 或带控制的 −0.1（那部分价值在状态里）
 *
 * **没有对这条阶梯写测试**，因为两个现有招式是有理由的例外：
 * 霸王斧 1 级 1.6（CD 18 秒，官方数）、狂炎涌 1 级 2.2（要蓄气）。
 * 断言阶梯会把这两条判成错的。所以阶梯是文档，测试守的是那些**能审计**的
 * 东西 —— 射程 = 官方 ×0.8、官方 CD、官方级别、level 升序。
 *
 * ## 弹道美术复用
 *
 * 新增的弹道招式复用现有 ProjKind：阴阳士全部 chiyanxi、仙术士 shuipu、
 * 唤灵 lingming、游侠 baiyujian。每招一种画法是美术活，留到以后。
 */
export const MOVES: Record<ClassId, { attack: MoveDef; moves: MoveDef[] }> = {
  jianshi: {
    attack: {
      name: '横剑击', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys' },
      official: { level: 1, range: 75 },
    },
    moves: [
      // 官方「追魂：每 3 秒 −80」。80 ÷ K = 20
      { name: '饮血剑舞', level: 1, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 20 }] },
        official: { level: 1, range: 75 } },
      { name: '回风拂柳', level: 1, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.1, dmgType: 'phys' },
        official: { level: 1, range: 75 } },
      // 官方「缚足（移动 −50）+ 颤栗（命中 −10）」。**颤栗待第 3 轮**（没有命中系统）
      { name: '剑刃噬心', level: 5, cd: 8, castTime: 0,
        spec: { kind: 'targeted', range: 120, dmgMul: 1.1, dmgType: 'phys',
          applies: [{ id: 'fuzu', duration: 3, mag: 0.5 }] },
        official: { level: 5, range: 150 } },
      // 官方「追魂 −150/3s」。150 ÷ K = 38
      { name: '分光斩影', level: 10, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.25, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 38 }] },
        official: { level: 10, range: 75 } },
      // cd 8 是官方明写的「间隔 8 秒」。官方还带颤栗 −18，**待第 3 轮**
      { name: '狂雷七星剑', level: 15, cd: 8, castTime: 0,
        spec: { kind: 'targeted', range: 120, dmgMul: 1.4, dmgType: 'phys',
          applies: [{ id: 'fuzu', duration: 3, mag: 0.5 }] },
        official: { level: 15, range: 150 } },
      { name: '慑魂一式', level: 20, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.65, dmgType: 'phys' },
        official: { level: 20, range: 75 } },
      // 官方「可同时对多个目标造成伤害」，做成自身圆是 demo 的选择（形状官方未写）
      { name: '剑荡八荒', level: 25, cd: 10, castTime: 0,
        spec: { kind: 'self_aoe', radius: 60, dmgMul: 1.8, dmgType: 'phys', knockback: 180 },
        official: { level: 25, range: 75 } },
    ],
  },

  haojie: {
    attack: {
      name: '开山斧', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys' },
      official: { level: 1, range: 75 },
    },
    moves: [
      // cd 18 是官方明写的「招式使用时间间隔18秒」，不是平衡拍的
      { name: '霸王斧', level: 1, cd: 18, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.6, dmgType: 'phys',
          applies: [{ id: 'hunmi', duration: 2 }] },
        official: { level: 1, range: 75 } },
      // 官方「追魂 −20/3s」。20 ÷ K = 5
      { name: '泣血斧', level: 1, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 5 }] },
        official: { level: 1, range: 75 } },
      { name: '祭血连环斧', level: 5, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.2, dmgType: 'phys' },
        official: { level: 5, range: 75 } },
      // 官方「追魂 −80/3s」。80 ÷ K = 20
      { name: '怒海狂涛', level: 10, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.25, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 20 }] },
        official: { level: 10, range: 75 } },
      // cd 12 是官方明写的「间隔 12 秒」。官方还带衰弱（武力智力 −5），**待第 3 轮**
      { name: '神工鬼斧', level: 15, cd: 12, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.5, dmgType: 'phys',
          applies: [{ id: 'hunmi', duration: 2 }] },
        official: { level: 15, range: 75 } },
      { name: '力斩千钧', level: 20, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.65, dmgType: 'phys' },
        official: { level: 20, range: 75 } },
      // cd 9 是官方明写的「间隔 9 秒」
      { name: '惊雷裂地', level: 25, cd: 9, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.9, dmgType: 'phys' },
        official: { level: 25, range: 75 } },
    ],
  },

  yinyangshi: {
    attack: {
      name: '炽炎袭', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
        dmgMul: 1.0, dmgType: 'magic', maxRange: 224,
        applies: [{ id: 'zhuihun', duration: 9, mag: 5 }] },
      official: { level: 1, range: 280 },
    },
    // **每一招 castTime 都 > 0**：官方原文每条都写「需要较长的蓄气时间」。
    // 0.6 这个数沿用现有狂炎涌的值，是 demo 自创
    moves: [
      { name: '火炎', level: 1, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.1, dmgType: 'magic', maxRange: 224 },
        official: { level: 1, range: 280 } },
      { name: '狂炎涌', level: 1, cd: 10, castTime: 0.6,
        // castTime 这一轮在 spec 与 MoveDef 上各有一份；Task 4 把 spec 那份删掉
        spec: { kind: 'ground_aoe', castTime: 0.6, range: 224, radius: 80, dmgMul: 2.2, dmgType: 'magic' },
        official: { level: 1, range: 280 } },
      { name: '残阳炙', level: 5, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.2, dmgType: 'magic', maxRange: 224 },
        official: { level: 5, range: 280 } },
      // 官方「缚足 −50」
      { name: '星火坠', level: 10, cd: 8, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.25, dmgType: 'magic', maxRange: 224,
          applies: [{ id: 'fuzu', duration: 3, mag: 0.5 }] },
        official: { level: 10, range: 280 } },
      // 官方带颤栗 −10，**待第 3 轮**
      { name: '业火焚心', level: 15, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.5, dmgType: 'magic', maxRange: 224 },
        official: { level: 15, range: 280 } },
      // 官方「致死 −50/3s，无视防御」。50 ÷ K = 13。
      // **「无视防御」当前无从实现** —— 还没有防御系统，没有防御可无视，第 3 轮补
      { name: '幻剑离火', level: 20, cd: 7, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.55, dmgType: 'magic', maxRange: 224,
          applies: [{ id: 'zhisi', duration: 9, mag: 13 }] },
        official: { level: 20, range: 280 } },
      // 330 是全游戏法系最远的一档
      { name: '金蛇狂舞', level: 25, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.8, dmgType: 'magic', maxRange: 264 },
        official: { level: 25, range: 330 } },
    ],
  },

  xianshushi: {
    attack: {
      name: '水瀑', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'shuipu', speed: 380, radius: 10,
        dmgMul: 1.0, dmgType: 'magic', maxRange: 168 },
      official: { level: 1, range: 210 },
    },
    moves: [
      // 官方「回复己方单体生命，回复力 125」。125 ÷ K = 31。
      // 距离是官方的「回复距离 260」
      { name: '回春术', level: 1, cd: 8, castTime: 0,
        spec: { kind: 'ally_heal', range: 208, heal: 31 },
        official: { level: 1, range: 260 } },
      // 官方「令己方单体处于再生状态，每 3 秒回复 70 点」。70 ÷ K = 18。
      // 距离官方未公布，借回春术那一档
      { name: '真元入体', level: 5, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 208,
          applies: [{ id: 'zaisheng', duration: 12, mag: 18 }] },
        official: { level: 5, range: null } },
      // 官方「己方多人疾影（移动 +15）+ 轻灵（回避 +8）」。
      // demo 做成己方单体（多人目标选择留到组队那一轮），**轻灵待第 3 轮**。
      // 1.15 与 15 秒都是 demo 自创：官方的 +15 是移动力点数，无从换算
      { name: '燕行术', level: 10, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 208,
          applies: [{ id: 'jiying', duration: 15, mag: 1.15 }] },
        official: { level: 10, range: null } },
      // 官方 15 级、260、**「需要较长的蓄气时间」**。这是仙术士唯一要蓄气的招
      { name: '寒冰刺', level: 15, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'shuipu', speed: 380, radius: 10,
          dmgMul: 1.5, dmgType: 'magic', maxRange: 208 },
        official: { level: 15, range: 260 } },
      // 官方「己方单体，回复力 350」。350 ÷ K = 88
      { name: '续命诀', level: 20, cd: 8, castTime: 0,
        spec: { kind: 'ally_heal', range: 208, heal: 88 },
        official: { level: 20, range: 260 } },
      // 官方「为本屏范围内己方清除不利异常状态」。「本屏」没给数，
      // 借同为仙术士群体范围技的天降甘霖（官方回复范围 420 × 0.8 = 336）
      { name: '太极清灵术', level: 25, cd: 20, castTime: 0,
        spec: { kind: 'dispel', radius: 336 },
        official: { level: 25, range: null } },
    ],
  },

  huanling: {
    attack: {
      name: '铃鸣', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11,
        dmgMul: 1.0, dmgType: 'magic', maxRange: 192 },
      official: { level: 1, range: 240 },
    },
    // **唤灵 1~4 级一招技能都没有**：它的第一招灵脉结络是官方 5 级。
    // 官方给唤灵 ≤25 级只有五条，其中 1 级那两条是普攻（铃鸣）与纯护盾招
    // （真言灵障，主体是吸收盾，第 3 轮才做）。这是官方分布的直接后果，不做补偿
    moves: [
      { name: '灵脉结络', level: 5, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 208, width: 76, dmgMul: 1.5, dmgType: 'magic',
          applies: [{ id: 'jiansu', duration: 2, mag: 0.5 }] },
        official: { level: 5, range: 260 } },
      // 官方两页数值冲突（资料站 260、专题页 240，见考据文档 §3 的 ⚠），
      // 按考据文档建议取资料站的 260。摄魂每跳量官方未公布，取 5，demo 自创
      { name: '流金焕铃', level: 10, cd: 7, castTime: 0,
        spec: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11,
          dmgMul: 1.25, dmgType: 'magic', maxRange: 208,
          applies: [{ id: 'shehun', duration: 9, mag: 5 }] },
        official: { level: 10, range: 260 } },
      { name: '铃鸣三啸', level: 20, cd: 6, castTime: 0,
        spec: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11,
          dmgMul: 1.65, dmgType: 'magic', maxRange: 192 },
        official: { level: 20, range: 240 } },
    ],
  },

  youxia: {
    attack: {
      name: '白羽箭', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
        dmgMul: 1.0, dmgType: 'phys', maxRange: 264 },
      official: { level: 1, range: 330 },
    },
    moves: [
      // 阵法类官方一律不公布距离，借同为 1 级的白羽箭那一档
      { name: '箭阵', level: 1, cd: 12, castTime: 0,
        spec: { kind: 'arrow_field', range: 264, radius: 110, dmgMul: 0.7,
          dmgType: 'phys', interval: 0.8, duration: 8 },
        official: { level: 1, range: null } },
      // 官方「追魂风箭，最大叠 10 层」。每跳量官方未公布，取 5，demo 自创
      { name: '旋风箭', level: 5, cd: 7, castTime: 0,
        spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
          dmgMul: 1.1, dmgType: 'phys', maxRange: 264,
          applies: [{ id: 'zhuihunfengjian', duration: 12, mag: 5 }] },
        official: { level: 5, range: 330 } },
      // 官方带颤栗，**待第 3 轮**
      { name: '飞羽弩箭', level: 15, cd: 6, castTime: 0,
        spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
          dmgMul: 1.5, dmgType: 'phys', maxRange: 264 },
        official: { level: 15, range: 330 } },
      // 官方「重伤（受治疗降低，叠 3 层）+ 多目标」。**重伤待第 3 轮**。
      // 官方只写「多目标」没写形状，做成前方线形是 demo 的选择
      { name: '疾如雷电', level: 20, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 264, width: 90, dmgMul: 1.45, dmgType: 'phys' },
        official: { level: 20, range: 330 } },
      // 官方「放置在地上，敌人触碰后眩晕，同时阵法立刻消失」。不带伤害
      { name: '旋箭阵', level: 25, cd: 12, castTime: 0,
        spec: { kind: 'trap_field', range: 264, radius: 70,
          applies: [{ id: 'xuanyun', duration: 2 }], duration: 12 },
        official: { level: 25, range: null } },
    ],
  },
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
    attackMove: MOVES.jianshi.attack,
    moves: MOVES.jianshi.moves,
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
    attackMove: MOVES.haojie.attack,
    moves: MOVES.haojie.moves,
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
    attackMove: MOVES.yinyangshi.attack,
    moves: MOVES.yinyangshi.moves,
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
    attackMove: MOVES.xianshushi.attack,
    moves: MOVES.xianshushi.moves,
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
    attackMove: MOVES.huanling.attack,
    moves: MOVES.huanling.moves,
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
    attackMove: MOVES.youxia.attack,
    moves: MOVES.youxia.moves,
    // 官方背景把黄忠、赵云、太史慈列为游侠一脉，取素白羽箭的白配弓木的褐
    tint: 0xcfd8c4,
  },
}

/**
 * 一招。官方资料站的一行 = 这里的一个 MoveDef。
 *
 * `castTime` 挂在这里而不是挂在 spec 上：**蓄气是招式的性质，不是判定形状的
 * 性质** —— 官方「阴阳士每一条招式都需要较长的蓄气时间」，横跨弹道与点地圆
 * 两种形状；仙术士寒冰刺是弹道也要蓄气。和第 1 轮把 interval 从 ally_regen
 * 提到状态目录是同一个论证。
 *
 * `official` 与 spec 里的数值**故意各写一份**：谁手改了 spec 的射程，
 * tests/moves.test.ts 那条「射程 = 官方 × 0.8」就会抓住。
 */
export interface MoveDef {
  name: string
  /** 官方级别 = 解锁门槛。普攻恒为 1 */
  level: number
  /** 招式使用时间间隔（秒）。普攻是 0（它走敏捷派生的 attackCd） */
  cd: number
  /** 蓄气秒数，0 = 无蓄气 */
  castTime: number
  spec: AttackSpec
  official: { level: number; range: number | null }
}

/**
 * 该等级已学会的招式。**必须是 moves 的前缀** —— moves 按 level 升序排，
 * 所以 filter 的结果就是 slice(0, k)。这条性质保证技能栏槽位随升级永不移动：
 * 按 3 今天是这一招，100 级时还是这一招。由 tests/moves.test.ts 钉住。
 *
 * 这是纯函数，level 已经在 PlayerNet 里，所以**已学招式不进协议**
 * —— 和 attrsOf、A* 路径同一套论证。
 */
export function skillsOf(cls: ClassId, level: number): MoveDef[] {
  return CLASSES[cls].moves.filter((m) => m.level <= level)
}

/** 按槽位取招式。越界返回 null —— slot 来自客户端命令，调用方必须处理 null */
export function moveOf(cls: ClassId, slot: number): MoveDef | null {
  if (!Number.isInteger(slot) || slot < 0) return null
  return CLASSES[cls].moves[slot] ?? null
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
