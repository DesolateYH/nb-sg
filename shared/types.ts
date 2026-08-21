/**
 * 官方共 6 个基础职业：剑侍、豪杰、阴阳士、仙术士、游侠、唤灵
 * （见 docs/superpowers/reference/qq-sanguo-official-data.md 第 1 节）。
 * 六个全部实现了。
 */
export type ClassId = 'jianshi' | 'haojie' | 'yinyangshi' | 'xianshushi' | 'huanling' | 'youxia'
export type MobType = 'zhuyeqing' | 'xiaomihou' | 'hongdiao'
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
export type ProjKind = 'chiyanxi' | 'lingming' | 'baiyujian' | 'shuipu'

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
  | 'huichengfu'         // 回城符
  | 'mj_zhenyuanruti'    // 真元入体秘籍
  | 'mj_jiandangbahuang' // 剑荡八荒秘籍
  | 'mj_bawangfu'        // 霸王斧秘籍
  | 'mj_kuangyanyong'    // 狂炎涌秘籍
  | 'mj_lingmaijieluo'   // 灵脉结络秘籍
  | 'mj_jianzhen'        // 箭阵秘籍

/**
 * 一次操作意图。绝大多数子步没有命令，所以 Input.cmd 通常是 null。
 * 为什么不做成稀疏命令流：服务端得知道两条命令之间过了多少个子步，
 * 否则沿路径走的位移两端对不上，和解必然发散。详见 plan 的
 * 「对 spec 的三处修正」第 1 条。
 */
export type Command =
  | { type: 'moveTo'; x: number; y: number }
  | { type: 'attackTarget'; id: string }
  /** 释放技能。需要落点的技能（狂炎涌）带 x/y，其余不带 */
  | { type: 'cast'; x?: number; y?: number }
  | { type: 'stop' }
  /**
   * 摇杆方向。0..255 整数 = 1/256 圈（≈1.4°）。
   *
   * **量化成整数是硬要求**，不是省带宽：两端从同一个整数算 cos/sin 才能
   * 逐位一致，传浮点弧度会让预测与和解发散。与 pathfind 的整数网格 A*
   * 是同一条纪律。
   *
   * 松手不发这个命令，发 stop —— 不为「停」再造一种命令。
   */
  | { type: 'moveDir'; dir: number }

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
  | { type: 'skill'; tx?: number; ty?: number }
  | { type: 'castDone'; tx?: number; ty?: number }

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
  hasSkill: boolean
  inventory: InventorySlot[]
  /** 右键点地的落点；路径走完置 null。重连后靠它重建 path */
  moveTarget: Waypoint | null
  /** 剩余路径点，[0] 是当前要走向的那个。派生状态，不进快照 */
  path: Waypoint[]
  /**
   * 摇杆按住时的方向（0..255 整数），松手为 null。
   *
   * **与 path / moveTarget 互斥**：这个非 null 时那两个必为空，反之亦然。
   * 两套移动语义永不同时生效，所以 moveDir 生效期间不跑 A*。
   *
   * 进 SelfNet（不进 PlayerNet）—— 和解的重放基准需要 ackSeq 那一刻的值，
   * 理由见 shared/protocol.ts 的 SelfNet.moveDir。
   */
  moveDir: number | null
  /** 锁定的普攻目标 mob id */
  targetId: string | null
  /** 蓄气中记着的技能落点，castDone 时消费 */
  castTarget: Waypoint | null
  /** 以下均为秒，由 dt 递减 */
  attackCd: number
  skillCd: number
  stun: number
  slow: number
  castRemain: number
  respawn: number
  dead: boolean
  anim: AnimName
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
  stun: number
  slow: number
  respawn: number
  dead: boolean
  anim: AnimName
  /** 巡逻圆的圆心 */
  spawnX: number
  spawnY: number
  /** 巡逻相位（弧度），绕 spawnX/spawnY 走定半径圆 */
  patrolPhase: number
  lastHitBy: string | null
}

export interface DropState {
  id: string
  itemId: ItemId
  count: number
  x: number
  y: number
  ttl: number
}

/**
 * 阵法：一块放在地上、会自己攻击附近敌人的场域。游侠「箭阵」用。
 * 官方明文「召唤其他阵法会让该阵法消失」，所以**一个玩家同时只能有一个**。
 */
export interface FieldState {
  id: string
  ownerId: string
  x: number
  y: number
  radius: number
  damage: number
  /** 距下一次自动攻击还有几秒 */
  cd: number
  cdMax: number
  /** 剩余存活秒数 */
  ttl: number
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
  slowSec: number
  traveled: number
  maxRange: number
}
