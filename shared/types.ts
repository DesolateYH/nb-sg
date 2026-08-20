export type ClassId = 'jianshi' | 'haojie' | 'yinyangshi' | 'xianshushi'
export type MobType = 'zhuyeqing' | 'xiaomihou' | 'hongdiao'
export type Facing = 1 | -1
export type AnimName = 'idle' | 'run' | 'jump' | 'attack' | 'cast' | 'dead'
export type ProjKind = 'chiyanxi' | 'hanbingci'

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

export interface Input {
  seq: number
  left: boolean
  right: boolean
  jump: boolean
  attack: boolean
  skill: boolean
}

export interface InventorySlot {
  itemId: ItemId
  count: number
}

/** stepPlayer 触发的动作，服务器据此生成命中盒；客户端只用来播动画 */
export type SimAction = { type: 'attack' } | { type: 'skill' } | { type: 'castDone' }

export interface PlayerState {
  id: string
  nickname: string
  cls: ClassId
  x: number
  y: number
  vx: number
  vy: number
  facing: Facing
  onGround: boolean
  hp: number
  maxHp: number
  atk: number
  level: number
  exp: number
  wuzhu: number
  hasSkill: boolean
  inventory: InventorySlot[]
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
  x: number
  y: number
  vx: number
  vy: number
  facing: Facing
  onGround: boolean
  hp: number
  maxHp: number
  attackCd: number
  stun: number
  slow: number
  respawn: number
  dead: boolean
  anim: AnimName
  spawnX: number
  spawnY: number
  patrolMin: number
  patrolMax: number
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

export interface ProjectileState {
  id: string
  kind: ProjKind
  ownerId: string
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
