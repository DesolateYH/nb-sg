import type { StatusApply, StatusId, StatusInstance } from './status'
import type { Equipped } from './equip'
import type { BountyState } from './bounty'
import type { WaystationId } from './waystation'
import type { Stats } from './stats'
import type { HomesteadLayout } from './homestead/types'

/**
 * 官方共 6 个基础职业：剑侍、豪杰、阴阳士、仙术士、游侠、唤灵
 * （见 docs/superpowers/reference/qq-sanguo-official-data.md 第 1 节）。
 * 六个全部实现了。
 */
export type ClassId = 'jianshi' | 'haojie' | 'yinyangshi' | 'xianshushi' | 'huanling' | 'youxia'
export type MobType = 'zhuyeqing' | 'xiaomihou' | 'hongdiao' | 'xiaohongzhu'
/**
 * 朝向弧度，0 = 正右，顺时针为正（y 轴向下）。
 * 横版时代是 1 | -1。俯视角下**只供渲染**，不参与任何判定——
 * 判定一律是圆与圆、或圆心距与射程，见 shared/combat.ts。
 */
export type Facing = number
export type AnimName = 'idle' | 'run' | 'jump' | 'attack' | 'cast' | 'dead'
/**
 * 弹丸种类。**每一种都必须有职业在用**——见 CLASSES 里的 projectile 规格。
 * 早先这里还有 'hanbingci'（寒冰刺）：那是仙术士最初的普攻，按官方数值校准之后
 * 改成了水瀑，寒冰刺就没人用了。悬空的枚举成员害我在两轮里两次去查"这个是谁在用"，
 * 所以删掉。寒冰刺是**真实存在的官方招式**（见 reference 文档第 3.6 节），
 * 只是当前没实现；真要实现时把它加回来、并把冰棱的画法从 git 历史里取回即可。
 */
export type ProjKind =
  | 'chiyanxi' | 'lingming' | 'baiyujian' | 'shuipu'
  // 名字里点明了形态的三招，各有自己的画法。复用别的画法时它们与自己的名字
  // 直接冲突：寒冰刺画成水滴、金蛇狂舞画成火球、旋风箭画成普通白羽箭
  | 'hanbing' | 'jinshe' | 'xuanfeng'

/** 地面平面上的一个点。路径点、移动目标、技能落点共用 */
export interface Waypoint {
  x: number
  y: number
}

export type ItemId =
  | 'wuzhu'              // 五铢（货币）
  | 'jinchuangyao'       // 金创药
  | 'xiaoducang'         // 小毒囊
  | 'qingshedan'         // 青蛇胆
  | 'dongwupi'           // 动物皮
  | 'diaopi'             // 貂皮
  // ── 装备。定义在 shared/equip.ts，数值 demo 自创 ──────────────────
  | 'tiejian'            // 铁剑（兵器 · 武力）
  | 'taomuzhang'         // 桃木杖（兵器 · 智力）
  | 'jingtiedao'         // 精铁长刀（兵器 · 武力）
  | 'xuanyuzhang'        // 玄玉杖（兵器 · 智力）
  | 'bujia'              // 布甲（护甲）
  | 'pijia'              // 皮甲（护甲）
  | 'yupei'              // 玉佩（配饰）
  | 'huyufu'             // 护玉符（配饰）
  | 'huichengfu'         // 回城符
  // ── 采集物。四带各一样，见 shared/gather.ts ──
  | 'zhusun'             // 竹笋（一带 竹林）
  | 'lugen'              // 芦根（二带 溪谷）
  | 'canyu'              // 残玉（三带 古迹）
  | 'chitiekuang'        // 赤铁矿（四带 乱石岗）
  // ── 打造出来的三件。只能造，货郎不卖，见 shared/craft.ts ──
  | 'chitiezhongjian'    // 赤铁重剑
  | 'canyufuzhang'       // 残玉浮杖
  | 'xuanshihuxin'       // 玄石护心镜
  | 'mj_zhenyuanruti'    // 真元入体秘籍
  | 'mj_jiandangbahuang' // 剑荡八荒秘籍
  | 'mj_bawangfu'        // 霸王斧秘籍
  | 'mj_kuangyanyong'    // 狂炎涌秘籍
  | 'mj_lingmaijieluo'   // 灵脉结络秘籍
  | 'mj_jianzhen'        // 箭阵秘籍
  // ── 生活职业加工链。追加枚举值，不是协议 schema 破坏性变更（itemId 仍是字符串），
  // 定义与价目见 shared/lifeRecipes.ts / lifeProducts.ts ──
  | 'zhusi'              // 竹丝（竹笋加工）
  | 'lugao'              // 芦膏（芦根加工）
  | 'yufen'              // 玉粉（残玉加工）
  | 'tieding'            // 铁锭（赤铁矿加工）
  | 'huichunsan'         // 回春散（芦膏+竹丝，消耗品）
  | 'yufu'               // 玉符（玉粉+铁锭）
  | 'zhuxie'             // 竹屑（副产品）
  | 'luzha'              // 芦渣（副产品）
  | 'suiyu'              // 碎玉（副产品）
  | 'kuangzha'           // 矿渣（副产品）

/**
 * 一次操作意图。绝大多数子步没有命令，所以 Input.cmd 通常是 null。
 * 为什么不做成稀疏命令流：服务端得知道两条命令之间过了多少个子步，
 * 否则沿路径走的位移两端对不上，和解必然发散。详见 plan 的
 * 「对 spec 的三处修正」第 1 条。
 */
export type Command =
  | { type: 'moveTo'; x: number; y: number }
  | { type: 'attackTarget'; id: string }
  /**
   * 释放技能。`slot` 是技能栏槽位（0 基）。需要落点或方向的招式带 x/y。
   * **slot 来自客户端，是不受信任的输入** —— 协议层做边界检查，
   * 模拟层再查「这一槽学了没有、CD 走完了没有」，那是游戏规则，两层职责不同。
   *
   * `targetId` 是**自动锁定**：客户端在没有有效目标时挑一只射程内最近的怪
   * 一起带过来，模拟层就地把 p.targetId 设成它。拆成「先 attackTarget
   * 再 cast」两条命令的话必然跨帧 —— 一个子步只带一条命令。
   */
  | { type: 'cast'; slot: number; x?: number; y?: number; targetId?: string }
  | { type: 'stop' }

/** 一个子步的输入。seq 与子步严格 1:1，这是预测和解能收敛的前提 */
export interface Input {
  seq: number
  cmd: Command | null
}

export interface InventorySlot {
  itemId: ItemId
  count: number
}

/**
 * stepPlayer 触发的动作，服务器据此结算；客户端只用来播特效。
 * tx / ty 是技能落点（只有 ground_aoe 用），没有落点时不填。
 */
export type SimAction =
  | { type: 'attack' }
  /** slot 是技能栏槽位，服务端据此取 spec */
  | { type: 'skill'; slot: number; tx?: number; ty?: number }
  | { type: 'castDone'; slot: number; tx?: number; ty?: number }
  /**
   * DoT / 再生的一跳。沿用「sim 吐动作、服务端结算」这条既有分工，
   * 不给 stepPlayer 加返回值或出参。
   * 客户端重放时会产生一堆这个，一律丢弃——HP 只走快照。
   */
  | { type: 'statusTick'; id: StatusId; effect: 'dot' | 'regen'; amount: number }

export interface PlayerState {
  id: string
  nickname: string
  cls: ClassId
  /** 圆心（横版时代是 AABB 左上角） */
  x: number
  y: number
  vx: number
  vy: number
  facing: Facing
  hp: number
  /**
   * 生命上限。**这是一份缓存**——真正的出处是 shared/attrs.ts 的体质派生，
   * 升级与重连时用 maxHpFor 重算。留一份在状态里是因为它进协议（别人的血条要用）。
   * 伤害基数没有对应字段：它每次出招现算 powerFor(cls, level, spec.dmgType)。
   */
  maxHp: number
  level: number
  exp: number
  wuzhu: number
  inventory: InventorySlot[]
  /**
   * 身上三个部位穿了什么。**必须进协议**（SelfNet）——穿了什么是状态，
   * 不是从 (cls, level) 能推出来的，而两端都要靠它算属性。
   * 这是「属性不进协议」那条规矩唯一的例外，理由见 shared/equip.ts。
   */
  equipped: Equipped
  /**
   * 手上那一张悬赏。一次只有一张，所以是单值不是数组 ——
   * 两张同时进行的话进度要分别记，见 shared/bounty.ts。
   */
  bounty: BountyState | null
  /**
   * 踏勘过的驿站。**只增不减**，开局只有中心村那一座。
   * 「必须先走到过才能传过去」是驿站全部的设计重量：没有它，
   * 传送页开局就点满，探索这件事直接消失。见 shared/waystation.ts
   */
  visited: WaystationId[]
  /**
   * 自己的家园布局。**进存档也进协议** —— 摆了什么、扩建几次是服务端的账，
   * 客户端推不出来（和 equipped / visited 同一类）。等级本身不存，由
   * 繁荣度与扩建次数现算，见 shared/homestead/expansion.ts。
   */
  homestead?: HomesteadLayout
  /** 累计战绩。**进存档**，也有一部分（击杀数）进协议给榜用 */
  stats: Stats
  /**
   * 还有多少秒算「在战斗中」。挨打或者打人都会把它顶满，归零之后才开始
   * 脱战回血。**不进协议也不进存档**：客户端不预测治疗（hp 只走快照），
   * 断线重连时从头算也没有任何损失。
   */
  combat: number
  /** 回血的零头累加。不攒的话每 tick 回的那点会被取整抹成 0 */
  regenAcc: number
  /** 右键点地的落点；路径走完置 null。重连后靠它重建 path */
  moveTarget: Waypoint | null
  /** 剩余路径点，[0] 是当前要走向的那个。派生状态，不进快照 */
  path: Waypoint[]
  /** 锁定的普攻目标 mob id */
  targetId: string | null
  /** 蓄气中记着的技能落点，castDone 时消费 */
  castTarget: Waypoint | null
  /**
   * 蓄气中的槽位，castDone 时消费。没在蓄气时是 -1。
   * 不记住这个的话 castDone 不知道该结算哪一招 —— 蓄气结束是隔了几个子步之后的事。
   */
  castSlot: number
  /** 以下均为秒，由 dt 递减 */
  attackCd: number
  /**
   * 每招各自的冷却剩余（秒），下标 = 技能栏槽位。
   * 长度 = CLASSES[cls].moves.length，职业不会变所以长度不变。
   * **长度是派生的，值不是** —— 对照 skillsOf：招式学没学能从 level 推，
   * 冷却剩多少是服务端的账，所以这个数组要进协议。
   */
  skillCds: number[]
  castRemain: number
  respawn: number
  dead: boolean
  anim: AnimName
  /**
   * 身上的状态（异常）。移速与可行动一律从这里现算，见 shared/status.ts。
   * 原来是 stun / slow 两个裸秒数字段，幅度表达不出来——slow 被写死成布尔
   * （`p.slow > 0 ? SLOW_FACTOR : 1`），官方的缚足 −50、千符炼心 −75
   * 两个档位没有区分度。
   */
  statuses: StatusInstance[]
}

export interface MobState {
  id: string
  type: MobType
  /** 圆心（横版时代是 AABB 左上角） */
  x: number
  y: number
  vx: number
  vy: number
  facing: Facing
  hp: number
  maxHp: number
  attackCd: number
  respawn: number
  dead: boolean
  anim: AnimName
  statuses: StatusInstance[]
  /**
   * 击退硬直窗口（秒）。**这不是状态**：它是物理表现——不让 AI 接管速度，
   * 让击退的 vx/vy 自己衰减完。只有 KNOCKBACK_STUN_S = 0.25 秒，
   * 做成状态会让每次剑荡八荒都在怪头上闪一个「昏」字图标，
   * 而昏迷是有官方语义的状态（「无法行动及回避攻击」）。所以两者分开。
   * **不进协议**——客户端不预测怪，用不上它。
   */
  hitstop: number
  /**
   * 重击的起手剩余秒数。0 = 没在起手。**只有守关精英会大于 0**。
   *
   * 和 hitstop 一样**不是状态**：它是这只怪自己的动作阶段，不该被
   * 太极清灵术那类「清除异常」碰到，也不需要图标与倒计时那一套。
   * 但它**要进协议**（MobNet.windup）—— 客户端得靠它画地上那个预警圈，
   * 而「看得出」正是这一招存在的理由。
   */
  windup: number
  /**
   * 已经出过几次手。用来数「每第 SLAM_EVERY 次换成重击」。
   * 不用随机：玩家数得出来，才谈得上预判。
   */
  attackCount: number
  /** 巡逻圆的圆心 */
  spawnX: number
  spawnY: number
  /** 巡逻相位（弧度），绕 spawnX/spawnY 走定半径圆 */
  patrolPhase: number
  lastHitBy: string | null
  /**
   * 守关精英。**进协议**——客户端要据此画得大一圈、名字加前缀；
   * 只靠 maxHp 反推的话，哪天普通怪调了血量就认错了。
   */
  elite: boolean
  /**
   * 还有多少秒算「在战斗中」。**不能用 hitstop 代替**：hitstop 只有击退才会
   * 设，一次普通的锁定普攻根本不碰它，于是一边挨打一边回血。不进协议。
   */
  combat: number
  /** 回血的计时累加，与玩家那一份同理。不进协议 */
  regenAcc: number
}

export interface DropState {
  id: string
  itemId: ItemId
  count: number
  x: number
  y: number
  ttl: number
  /**
   * 谁打死的那只怪掉的。**只有自动拾取看它**：拥有者本人与他的队友走近了
   * 东西自己进包，别人路过不动。手动按 C 那条路仍然不看归属（谁都能捡），
   * 所以这不是「锁定归属」，只是「替谁自动捡」。
   *
   * null 是无主：DoT 打死时 lastHitBy 可能是空串（见 combatResolve 的说明），
   * 那种掉落谁都不会自动捡到，手动照旧。
   */
  ownerId: string | null
  /**
   * 拥有者上次连接用的凭据 token，断线时记下（见 Room.removePlayer）。
   *
   * ownerId 是连接级的 playerId，重连必换；token 才是跨连接稳定的身份。
   * 重登时按它把掉落认回新 playerId（见 Room.reclaimDrops），否则
   * autoPickup 只认 ownerId，一件永远认不出的掉落会躺在地上直到过期。
   * 不进快照（dropNet 不带它），只是服务端内部账。
   */
  ownerToken?: string | null
}

/**
 * 阵法：一块放在地上、会自己攻击附近敌人的场域。游侠「箭阵」用。
 * 官方明文「召唤其他阵法会让该阵法消失」，所以**一个玩家同时只能有一个**。
 */
export interface FieldState {
  id: string
  ownerId: string
  /**
   * 阵法种类，决定 stepFields 怎么推进它：
   * `arrow` 按 interval 自动攻击最近的怪；`trap` 被碰到就挂状态然后自己消失。
   * **互斥规则（一人一座）对两种共同生效** —— 官方明文
   * 「召唤其他阵法会让该阵法消失」。
   */
  kind: 'arrow' | 'trap' | 'guard' | 'burn' | 'rain'
  x: number
  y: number
  radius: number
  /** trap 不带伤害，填 0 */
  damage: number
  /** 距下一次自动攻击还有几秒 */
  cd: number
  cdMax: number
  /** 剩余存活秒数 */
  ttl: number
  /** trap 触碰时挂的状态。arrow 用不上，填空数组 */
  applies: StatusApply[]
}

export interface ProjectileState {
  id: string
  kind: ProjKind
  ownerId: string
  /** 追踪目标。普攻弹道必中，飞行只是表演 */
  targetId: string | null
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  damage: number
  /** 命中时挂的状态。从 spec.applies 复制一份带走，飞行途中不变 */
  applies: StatusApply[]
  traveled: number
  maxRange: number
}
