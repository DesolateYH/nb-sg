import {
  attackCdOf, attrsOf, maxHpOf, powerOf, sumAttrs, type Attrs, type DmgType,
} from './attrs'
import { scaleOfficial, type StatusApply, type StatusId } from './status'
import type { ClassId, ProjKind } from './types'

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
  | {
      kind: 'targeted'; range: number; dmgMul: number; dmgType: DmgType; applies?: StatusApply[]
      /** 按目标身上的状态层数追加伤害，命中后整条消耗（游侠 60 级追风逐电） */
      consumeStacks?: { id: StatusId; dmgPerStack: number }
      /** 按实际造成的伤害吸血，目标某状态层数越多吸得越多（游侠 45 级风驰箭走） */
      lifesteal?: { id: StatusId; base: number; perStack: number }
      /** 目标有吸收盾时直接击破并追加伤害（唤灵 100 级铃引秘箓） */
      breakShield?: { bonus: number }
      /** 目标生命比例低于阈值时追加伤害（游侠 80 级星火长羽） */
      lowHpBonus?: { threshold: number; bonus: number }
      /** 目标生命比例高于阈值时追加伤害（唤灵 80 级灵飞尊威） */
      highHpBonus?: { threshold: number; bonus: number }
      /** 目标带指定状态时必定暴击（官方游侠 110 矢灵镇雷霆的机制入口） */
      forcedCritWhen?: StatusId[]
    }
  | { kind: 'self_aoe'; radius: number; dmgMul: number; dmgType: DmgType; knockback: number }
  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; dmgType: DmgType; maxRange: number; applies?: StatusApply[] }
  /**
   * 点地圆形群攻。**castTime 已经搬到 MoveDef 上了** —— 蓄气是招式的性质，
   * 不是判定形状的性质（阴阳士的弹道招式也全都蓄气）。
   */
  | { kind: 'ground_aoe'; range: number; radius: number; dmgMul: number; dmgType: DmgType }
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
  | {
      kind: 'line_aoe'; range: number; width: number; dmgMul: number; dmgType: DmgType
      applies?: StatusApply[]
      /** 目标有吸收盾时按盾量追加伤害（唤灵 140 级灵蝶翩幻梦） */
      shieldBonus?: { perShield: number }
    }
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
   * 己方**多人**持续增益。仙术士 1 级玄冰护盾用——官方原文
   * 「令己方多人处于玄盾状态，受伤 −10%」。与 ally_buff 的区别：
   * 那个按最近挑一个，这个按半径覆盖施法者周围所有存活己方（切磋对手除外）。
   */
  | { kind: 'ally_area_buff'; radius: number; applies: StatusApply[] }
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
   * 持续给阵内己方挂增益的场域（游侠 10 级御箭阵「降低附近队友受伤」）。
   * 与 arrow_field 的区别：打的是己方不是怪，不自动攻击；与 trap_field 的区别：
   * 触碰不消耗，一直续到阵法到期。复用 FieldState.applies 存增益，
   * 不新增协议/存档字段。
   */
  | { kind: 'guard_field'; range: number; radius: number; applies: StatusApply[]; duration: number }
  /**
   * 落地持续燃烧的场域（游侠 50 级炙火长箭「落地持续燃烧，DoT + 缚足」）。
   * 与 trap_field 的区别：触碰不消失；与 arrow_field 的区别：不自动射箭，
   * 靠每 tick 续上的 applies（DoT/缚足）造成伤害。
   */
  | {
      kind: 'burn_field'; range: number; radius: number
      dmgMul: number; dmgType: DmgType; applies: StatusApply[]; duration: number
    }
  /**
   * 前方区域持续落箭（游侠 90 级万箭穿心）。按 interval 对整块区域造成伤害，
   * 并给命中者挂 applies（缚足）。与 arrow_field 的区别是群伤而非单体炮台。
   */
  | {
      kind: 'rain_field'; range: number; radius: number
      dmgMul: number; dmgType: DmgType; interval: number; duration: number
      applies: StatusApply[]
    }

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
  /** 普攻。右键点怪触发，**不占技能栏**，CD 走敏捷派生的 attackCd */
  attack: MoveDef
  /** 技能栏。**按 level 升序**，见 skillsOf */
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
 * 弹道招式**默认复用职业的普攻画法**：阴阳士 chiyanxi、仙术士 shuipu、
 * 唤灵 lingming、游侠 baiyujian。每招一种画法是美术活。
 *
 * 例外是**名字里点明了形态**的那三招 —— 复用会和名字直接冲突：
 * 寒冰刺（hanbing）不能画成水滴、金蛇狂舞（jinshe）不能画成火球、
 * 旋风箭（xuanfeng）不能画成普通白羽箭。配色与「是不是物理弹丸」
 * 在 shared/proj.ts，与 dmgType 的一致性由 tests/projKinds.test.ts 钉住。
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
      // cd 12 是官方明写的「间隔 12 秒」。官方还带衰弱（武力智力 −5），
      // 时长未公布取 9 秒（demo 自创）
      { name: '神工鬼斧', level: 15, cd: 12, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.5, dmgType: 'phys',
          applies: [{ id: 'hunmi', duration: 2 }, { id: 'shuairuo', duration: 9, mag: 5 }] },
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
        spec: { kind: 'ground_aoe', range: 224, radius: 80, dmgMul: 2.2, dmgType: 'magic' },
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
        spec: { kind: 'projectile', proj: 'jinshe', speed: 420, radius: 12,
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
      // 官方 1 级「玄冰护盾：令己方多人处于玄盾状态，受伤 −10%」。
      // 半径官方未公布，借同职业技能太极清灵术（「本屏」→ 336）的一半，
      // 免得一个 1 级招盖住大半张图；−10% 是官方数，照写 0.9。
      { name: '玄冰护盾', level: 1, cd: 12, castTime: 0,
        spec: { kind: 'ally_area_buff', radius: 168,
          applies: [{ id: 'xiandun', duration: 15, mag: 0.9 }] },
        official: { level: 1, range: null } },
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
      // 官方「己方多人疾影（移动 +15）+ 轻灵（回避 +8）」。多人目标选择留到组队那轮，
      // 这里把官方明文的两条状态都补全：轻灵 +8 是官方点数，时长 15 秒 demo 自创
      { name: '燕行术', level: 10, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 208,
          applies: [
            { id: 'jiying', duration: 15, mag: 1.15 },
            { id: 'qingling', duration: 15, mag: 8 },
          ] },
        official: { level: 10, range: null } },
      // 官方 15 级凝神静心「己方多人破邪（命中 +40）」。
      // +40 是官方点数，多人目标选择留到组队轮，这里按己方单体实现；时长 15 秒 demo 自创
      { name: '凝神静心', level: 15, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 208,
          applies: [{ id: 'poxie', duration: 15, mag: 40 }] },
        official: { level: 15, range: null } },
      // 官方 15 级、260、**「需要较长的蓄气时间」**。这是仙术士唯一要蓄气的招
      { name: '寒冰刺', level: 15, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'hanbing', speed: 380, radius: 10,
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
      // 官方 40 级天降甘霖「范围 420，己方多人，回复力 280」。
      // 420 × 0.8 = 336；280 ÷ K = 70。这才是官方的群体瞬回，
      // 之前 ally_area 原型一直空着等这一招。
      { name: '天降甘霖', level: 40, cd: 8, castTime: 0,
        spec: { kind: 'ally_area', radius: 336, heal: 70 },
        official: { level: 40, range: 420 } },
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
      // 官方 1 级真言灵障「伤害部分转换为可吸收伤害的唤灵之盾」。
      // 官方未公布转化比例和盾额，demo 用固定盾量 30、持续 12 秒（明标自创）。
      { name: '真言灵障', level: 1, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 0,
          applies: [{ id: 'huanlingzhi', duration: 12, mag: 30 }] },
        official: { level: 1, range: null } },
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
      // 官方 30 级青铃合明「小法阵：附近队友受到伤害降低」。
      // 半径/时长官方未公布，借游侠御箭阵的 0.9 减伤与 10 秒，明标 demo 自创
      { name: '青铃合明', level: 30, cd: 12, castTime: 0,
        spec: { kind: 'guard_field', range: 208, radius: 130,
          applies: [{ id: 'xiandun', duration: 1.5, mag: 0.9 }], duration: 10 },
        official: { level: 30, range: null } },
      // 官方 70 级百川激铃「多目标；虚弱（全属性 −3）」。
      // 形状沿用唤灵唯一的群攻（灵脉结络的前方线形）；官方 70 级未公布距离，
      // 借唤灵主力档 240 × 0.8 = 192。持续时长 demo 自创。
      // 官方 60 级铃音琳琅「小法阵：附近队友造成的伤害提升」。
      // 幅度/半径/时长官方未公布，demo 取 +15%、半径130、10秒
      { name: '铃音琳琅', level: 60, cd: 12, castTime: 0,
        spec: { kind: 'guard_field', range: 208, radius: 130,
          applies: [{ id: 'linyun', duration: 1.5, mag: 1.15 }], duration: 10 },
        official: { level: 60, range: null } },
      { name: '百川激铃', level: 70, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 192, width: 76, dmgMul: 1.8, dmgType: 'magic',
          applies: [{ id: 'xuruo', duration: 9, mag: 3 }] },
        official: { level: 70, range: null } },
      // 官方 80 级灵飞尊威「对高生命目标伤害提升」。
      // 阈值 70% 与加成 40 点官方未公布，demo 自创。
      // CD 例外：本招带条件加成（高血目标追加），不按单体档 6 对齐，保留 10。
      { name: '灵飞尊威', level: 80, cd: 10, castTime: 0,
        spec: { kind: 'targeted', range: 192, dmgMul: 1.8, dmgType: 'magic',
          highHpBonus: { threshold: 0.7, bonus: 40 } },
        official: { level: 80, range: 240 } },
      // 官方 100 级铃引秘箓「目标有吸收护盾则直接击破并追加伤害」。
      // 追加伤害的数额官方未公布，demo 取固定 30。
      // CD 例外：本招带条件加成（破盾追加），不按单体档 6 对齐，保留 12。
      { name: '铃引秘箓', level: 100, cd: 12, castTime: 0,
        spec: { kind: 'targeted', range: 192, dmgMul: 2.0, dmgType: 'magic',
          breakShield: { bonus: 30 } },
        official: { level: 100, range: 240 } },
      // 官方 140 级灵蝶翩幻梦「有盾时按盾加伤；幻梦（减速，叠 3 层眩晕 2 秒）」。
      // 幻梦 + 按盾加伤两个官方效果都在这里。比例官方未公布，demo 取每点盾 +0.5 伤害。
      // 射程 280 × 0.8 = 224。
      // CD 例外：本招带条件加成（有盾按盾加伤），线形群攻档 10 之上保留 12。
      { name: '灵蝶翩幻梦', level: 140, cd: 12, castTime: 0,
        spec: { kind: 'line_aoe', range: 224, width: 76, dmgMul: 2.0, dmgType: 'magic',
          applies: [{ id: 'huanmeng', duration: 9, mag: 0.8 }],
          shieldBonus: { perShield: 0.5 } },
        official: { level: 140, range: 280 } },
      // 官方 150 级罡风唤雪铃「摄魂刷新；召唤雪铃持续攻击」。
      // 这里实现摄魂刷新（同名状态刷新时长、不叠层）；召唤雪铃属新增实体，
      // 要动协议与场景实体，留给人工。射程官方未公布，借 240 档。
      { name: '罡风唤雪铃', level: 150, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 192, dmgMul: 2.2, dmgType: 'magic',
          applies: [{ id: 'shehun', duration: 12, mag: 8 }] },
        official: { level: 150, range: null } },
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
      // 官方 1 级「箭神护体：降低自己受到的伤害」。官方未公布幅度，
      // demo 取受伤乘数 0.9（减伤 10%），与仙术士玄冰护盾同档。
      // range=0 在 applyAllyBuff 里表示「只作用于自己」，见那处注释。
      { name: '箭神护体', level: 1, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 0,
          applies: [{ id: 'xiandun', duration: 15, mag: 0.9 }] },
        official: { level: 1, range: null } },
      // 官方「追魂风箭，最大叠 10 层」。每跳量官方未公布，取 5，demo 自创
      { name: '旋风箭', level: 5, cd: 7, castTime: 0,
        spec: { kind: 'projectile', proj: 'xuanfeng', speed: 520, radius: 9,
          dmgMul: 1.1, dmgType: 'phys', maxRange: 264,
          applies: [{ id: 'zhuihunfengjian', duration: 12, mag: 5 }] },
        official: { level: 5, range: 330 } },
      // 官方带颤栗，**待第 3 轮**
      // 官方 10 级御箭阵「降低附近队友受伤」。幅度官方未公布，
      // demo 借同为减伤的玄盾 0.9；放置半径与时长也是 demo 自创。
      { name: '御箭阵', level: 10, cd: 12, castTime: 0,
        spec: { kind: 'guard_field', range: 264, radius: 140,
          applies: [{ id: 'xiandun', duration: 1.5, mag: 0.9 }], duration: 10 },
        official: { level: 10, range: null } },
      { name: '飞羽弩箭', level: 15, cd: 6, castTime: 0,
        spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
          dmgMul: 1.5, dmgType: 'phys', maxRange: 264 },
        official: { level: 15, range: 330 } },
      // 官方「重伤（受治疗降低，叠 3 层）+ 多目标」。每层 ×0.8（幅度 demo 自创）。
      // 官方只写「多目标」没写形状，做成前方线形是 demo 的选择
      { name: '疾如雷电', level: 20, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 264, width: 90, dmgMul: 1.45, dmgType: 'phys',
          applies: [{ id: 'zhongshang', duration: 9, mag: 0.8 }] },
        official: { level: 20, range: 330 } },
      // 官方「放置在地上，敌人触碰后眩晕，同时阵法立刻消失」。不带伤害
      { name: '旋箭阵', level: 25, cd: 12, castTime: 0,
        spec: { kind: 'trap_field', range: 264, radius: 70,
          applies: [{ id: 'xuanyun', duration: 2 }], duration: 12 },
        official: { level: 25, range: null } },
      // 官方 45 级风驰箭走「按伤害吸血，目标追魂风箭层数越多吸得越多」。
      // 比例（基数 10%、每层 +5%）官方未公布，demo 自创。层数不消耗。
      // CD 例外：本招吸血随追魂层数提升（条件加成），不按单体档 6 对齐，保留 8。
      // 既有 cdAudit / cdAuditLines 测试把这一条钉为「与档位不符」，改动会破坏那些断言。
      { name: '风驰箭走', level: 45, cd: 8, castTime: 0,
        spec: { kind: 'targeted', range: 264, dmgMul: 1.4, dmgType: 'phys',
          lifesteal: { id: 'zhuihunfengjian', base: 0.1, perStack: 0.05 } },
        official: { level: 45, range: 330 } },
      // 官方 50 级炙火长箭「向前射火焰箭，落地持续燃烧，DoT + 缚足」。
      // 幅度/时长官方未公布，DoT 借中毒、缚足取 −50%，都是 demo 自创。
      { name: '炙火长箭', level: 50, cd: 12, castTime: 0,
        spec: { kind: 'burn_field', range: 264, radius: 80, dmgMul: 1.2, dmgType: 'phys',
          applies: [{ id: 'zhongdu', duration: 3, mag: 10 }, { id: 'fuzu', duration: 3, mag: 0.5 }],
          duration: 8 },
        official: { level: 50, range: 330 } },
      // 官方 55 级箭无虚发「易伤（叠 3 层）+ 多目标」。
      // 330 → 264；每层 ×1.2 是 demo 自创。做成前方线形与另两个群攻一致。
      { name: '箭无虚发', level: 55, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 264, width: 90, dmgMul: 1.7, dmgType: 'phys',
          applies: [{ id: 'yishang', duration: 9, mag: 1.2 }] },
        official: { level: 55, range: 330 } },
      // 官方 60 级追风逐电「按追魂风箭层数追加伤害（触发后该状态消失）」。
      // 每层加 5（与旋风箭每跳 mag 同档，demo 自创）。形状用 targeted，
      // 因为官方写的是「按层数追加伤害」的单体追击招。
      // CD 例外：本招带条件加成（消耗追魂层数追加），不按单体档 6 对齐，保留 10。
      { name: '追风逐电', level: 60, cd: 10, castTime: 0,
        spec: { kind: 'targeted', range: 264, dmgMul: 1.5, dmgType: 'phys',
          consumeStacks: { id: 'zhuihunfengjian', dmgPerStack: 5 } },
        official: { level: 60, range: 330 } },
      // 官方 70 级日月如箭「无力（造成伤害降低，叠 3 层）+ 多目标」。
      // 330 → 264 照例 ×0.8；每层 0.8 是 demo 自创。形状沿用疾如雷电的前方线形。
      { name: '日月如箭', level: 70, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 264, width: 90, dmgMul: 1.8, dmgType: 'phys',
          applies: [{ id: 'wuli', duration: 9, mag: 0.8 }] },
        official: { level: 70, range: 330 } },
      // 官方 80 级星火长羽「对低生命目标额外伤害」。
      // 阈值 30% 与加成 40 点官方未公布，demo 自创。
      // CD 例外：本招带条件加成（低血追加、带异常必定暴击），不按单体档 6 对齐，保留 10。
      { name: '星火长羽', level: 80, cd: 10, castTime: 0,
        spec: { kind: 'targeted', range: 264, dmgMul: 1.8, dmgType: 'phys',
          lowHpBonus: { threshold: 0.3, bonus: 40 },
          // 官方 110 级矢灵镇雷霆「目标带追魂/缚足时必定暴击」。技能栏上限 14
          // 已被 90 级前的招式占满，新增招式要动协议（tier 4），所以 demo 把
          // 这条必暴机制承载在 80 级这招上，触发条件仍是官方那两条状态。
          forcedCritWhen: ['zhuihun', 'zhuihunfengjian', 'fuzu'] },
        official: { level: 80, range: 330 } },
      // 官方 90 级万箭穿心「前方区域持续落箭 + 缚足」。
      // 半径/间隔/时长官方未公布，demo 自创；缚足取 −50%。
      { name: '万箭穿心', level: 90, cd: 12, castTime: 0,
        spec: { kind: 'rain_field', range: 264, radius: 110, dmgMul: 0.9, dmgType: 'phys',
          interval: 0.8, duration: 6, applies: [{ id: 'fuzu', duration: 2, mag: 0.5 }] },
        official: { level: 90, range: 330 } },
    ],
  },
}

/**
 * 职业配置。**招式全在 MOVES 里**，这里只留下不属于任何单招的三个东西：
 * 名字、移速、渲染主色。
 *
 * 第 2 轮之前这里还有 skillCd / attackName / skillName / skill / manual 五个字段，
 * 那是「一个职业只有一招」时代的形状。现在每职业 3~7 招，各有自己的级别、CD、
 * 蓄气与官方出处，所以它们全都搬进了 MoveDef —— 留在这里就是第二份出处。
 *
 * speed 留下：一条属性给不出移速与攻速两个互相冲突的序，推导见
 * docs/superpowers/specs/2026-08-21-character-menu-attributes-design.md 第 2.2 节。
 */
export const CLASSES: Record<ClassId, ClassConfig> = {
  jianshi: { id: 'jianshi', name: '剑侍', speed: 220, tint: 0x4f9dff, ...MOVES.jianshi },
  haojie: { id: 'haojie', name: '豪杰', speed: 180, tint: 0xd9772f, ...MOVES.haojie },
  yinyangshi: { id: 'yinyangshi', name: '阴阳士', speed: 200, tint: 0xb45cf2, ...MOVES.yinyangshi },
  // 官方从不公布各职业的初始属性点（资料站《人物属性》页只说「系统根据职业
  // 特色固定分配」），所以属性值是 demo 自创的平衡值，不是还原值。
  // 有官方依据的只有两条定性结论，都落在 ATTRS_BASE.huanling 里了：
  //   「防御能力更高」→ 体质 14（派生 110 血），高于阴阳士 10 与仙术士 12
  //   「可以快速地释放技能」→ 敏捷 7（派生 0.4s），比另外两个法系的 5 快
  xianshushi: { id: 'xianshushi', name: '仙术士', speed: 200, tint: 0x3fd6a8, ...MOVES.xianshushi },
  // 官方技能诗里唤灵的主色是金：「流金四海焕辉光」「百阳乾照生激电」
  huanling: { id: 'huanling', name: '唤灵', speed: 200, tint: 0xf0c94b, ...MOVES.huanling },
  // 最远的射程配最脆的身板，这是远程物理该有的取舍。
  // 官方背景把黄忠、赵云、太史慈列为游侠一脉，取素白羽箭的白配弓木的褐
  youxia: { id: 'youxia', name: '游侠', speed: 210, tint: 0xcfd8c4, ...MOVES.youxia },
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
  if (!isClassId(cls)) return []
  // 非有限等级按 1 级处理：NaN 会让 filter 全部落空、Infinity 会把所有招式一次解锁。
  // 和 attrsOf 的退化规则保持一致，存档被改坏时也不该崩或越权。
  const lv = Number.isFinite(level) ? Math.max(1, level) : 1
  return CLASSES[cls].moves.filter((m) => m.level <= lv)
}

/**
 * 按槽位取招式。越界返回 null —— slot 来自客户端命令，调用方必须处理 null；
 * 未知职业同样返回 null，不抛错。
 */
export function moveOf(cls: ClassId, slot: number): MoveDef | null {
  if (!isClassId(cls)) return null
  if (!Number.isInteger(slot) || slot < 0) return null
  return CLASSES[cls].moves[slot] ?? null
}

export const CLASS_IDS: ClassId[] = ['jianshi', 'haojie', 'yinyangshi', 'xianshushi', 'huanling', 'youxia']



export function isClassId(v: unknown): v is ClassId {
  return typeof v === 'string' && (CLASS_IDS as string[]).includes(v)
}


/**
 * 一次出招的最终伤害。第一个参数是 powerOf 算出的伤害基数（武力或智力）。
 *
 * 非有限或负数直接返回 0：负伤害会变成治疗、NaN/Infinity 会写进血量，
 * 之后 hp 与任何比较都恒假。正常招式 atk ≥ 0 且 dmgMul > 0，不受影响。
 */
export function damageOf(atk: number, dmgMul: number): number {
  if (!Number.isFinite(atk) || !Number.isFinite(dmgMul) || atk < 0 || dmgMul < 0) return 0
  // 两个入参各自有限，乘积仍可能溢出成 Infinity（MAX_VALUE × 2）：
  // 那个 Infinity 会绕过上面的守门直接写进血量，之后所有比较都恒假。
  const dmg = atk * dmgMul
  if (!Number.isFinite(dmg)) return 0
  return Math.round(dmg)
}

/**
 * 以下三个是「(职业, 等级) → 派生值」的便捷入口。属性层的公式全在
 * shared/attrs.ts，这里只是把 attrsOf 与派生函数串起来，省得每个调用点
 * 都写两层。**属性不进协议**，两端都靠这三个函数从 level 现算。
 */

/**
 * 等级属性 + 装备加成。装备之前这三个函数只吃 (cls, level)，属性因此完全
 * 不用进协议；装备打破了那一条，所以多一个可选的加成参数。
 * **默认不给就是零加成**，老调用点一个字都不用改。
 */
function attrsWith(cls: ClassId, level: number, bonus?: Attrs): Attrs {
  const base = attrsOf(cls, level)
  return bonus ? sumAttrs(base, bonus) : base
}

/** 该职业该等级（含装备）的生命上限 */
export function maxHpFor(cls: ClassId, level: number, bonus?: Attrs): number {
  if (!isClassId(cls)) return 0
  return maxHpOf(attrsWith(cls, level, bonus))
}

/** 该职业该等级（含装备）的攻速间隔（秒）。stepPlayer 的 ctx.attackCd 用它 */
export function attackCdFor(cls: ClassId, level: number, bonus?: Attrs): number {
  if (!isClassId(cls)) return Infinity
  return attackCdOf(attrsWith(cls, level, bonus))
}

/** 该职业该等级（含装备）的物理或法术伤害基数 */
export function powerFor(
  cls: ClassId, level: number, t: DmgType, bonus?: Attrs, penalty?: Attrs,
): number {
  if (!isClassId(cls)) return 0
  const base = attrsWith(cls, level, bonus)
  // 衰弱（武力/智力 −5）这类属性削减在出招时现算。老调用不传 penalty，
  // sumAttrs 会原样返回基础属性，逐位不变。
  return powerOf(penalty ? sumAttrs(base, penalty) : base, t)
}

/** 该槽位招式的蓄气时间。越界或没这一招返回 0 */
export function castTimeOf(cls: ClassId, slot: number): number {
  return moveOf(cls, slot)?.castTime ?? 0
}

/**
 * 普攻射程。锁定制下 stepPlayer 靠它判断「走到位了没有」。
 * targeted 取 range，projectile 取 maxRange——两者语义都是「圆心距上限」。
 * 不给 AttackSpec 加统一的 range 字段：那会牵动 Effects.ts 与四处测试，
 * 而这个函数已经够用。
 */
export function attackRangeOf(cls: ClassId): number {
  if (!isClassId(cls)) return 0
  const a = CLASSES[cls].attack.spec
  if (a.kind === 'targeted') return a.range
  if (a.kind === 'projectile') return a.maxRange
  return 0
}
