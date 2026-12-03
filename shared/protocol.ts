import {
  CHAT_MAX_LEN, INVENTORY_SLOTS, MAX_INPUT_SEQ, MAX_SKILL_SLOTS, NICKNAME_MAX,
} from './constants'
import { isClassId } from './classes'
import { STOCK, isStockItem } from './npc'
import { isEquipPart, type EquipPart, type Equipped } from './equip'
import { isBountyId, type BountyId, type BountyState } from './bounty'
import { isWaystationId, type WaystationId } from './waystation'
import { isGatherId } from './gather'
import { isRecipeId } from './craft'
import { isBuildingId } from './homestead/catalog'
import type { HomesteadBuildingId, HomesteadLayout } from './homestead/types'
import type { Stats } from './stats'
import type { StatusId } from './status'
import type {
  AnimName, ClassId, Command, Facing, Input, InventorySlot, ItemId, MobType,
  ProjKind, Waypoint,
} from './types'

/**
 * 协议版本。`join` 带上它，`welcome` 回一份。
 *
 * 为什么现在就要有：第 3、6、7 轮会改变客户端**解释**快照的方式（新的目标
 * 字段、新的槽位、新的怪物阶段）。而部署一份新的静态文件**不会**替换掉已经
 * 打开的旧页面 —— 那个页面会带着旧的理解一直重连上来，把新槽位当成老招式画。
 * 版本对不上时明确提示刷新，比让它静默地画错要好。
 *
 * 1 = 引入这个字段之前的那一版，缺省就按它算。
 * 2 = 加入版本握手的这一版；**此刻还没有任何破坏性改动**，所以两版都收。
 * 真正发布新的目标规则或新招式时，这个数和 `MIN_CLIENT_VERSION` 一起往上抬。
 */
export const PROTOCOL_VERSION = 2

/**
 * 还肯接待的最老客户端版本。比它更老的收到一句可读的刷新提示然后断开。
 *
 * 现在是 1：版本握手本身不改变任何行为，旧页面照样玩得下去，
 * 这一轮不该把正在玩的人踢下线。
 */
export const MIN_CLIENT_VERSION = 1

/**
 * 服务器主动关闭时用的 WebSocket 关闭码。
 *
 * 1000（正常关闭）区分不出「服务器重启」和「这个客户端被拒了」，而两者
 * 该有完全不同的反应：前者要继续重试等服务器回来，后者要停下。
 * 4000~4999 是留给应用自己定义的区间。
 */
export const CLOSE_SERVER_CLOSING = 4001

/**
 * 服务端会发出的错误码。**收窄成联合类型而不是裸字符串**，
 * 这样下面那张重试分类表漏掉一个码时类型检查就会报出来。
 */
export type ErrorCode =
  | 'ROOM_FULL'
  | 'ALREADY_JOINED'
  | 'BAD_MESSAGE'
  | 'NOT_JOINED'
  | 'INTERNAL_ERROR'
  | 'VERSION_MISMATCH'
  | 'TOO_MANY_ATTEMPTS'
  | 'SLOW_CONNECTION'

/**
 * 这个错误值不值得自动重试。**分类只有这一处出处** ——
 * 客户端照着它决定是继续退避重连还是停下来等玩家操作。
 *
 * 判据是「等一会儿再来有没有可能成功」：
 *   - 房间满了、服务器内部故障、连接太慢被断：等一会儿有戏 → 重试
 *   - 重复登录、消息不合法、没加入就发指令、版本对不上：再来一百次也一样，
 *     而且前三种说明客户端自己有问题，重试只会把服务器当沙包 → 停下
 *   - 建连太频繁被限流：这是**为了挡住停不下来的旧页面**才有的闸
 *     （见第 2 轮的协议兼容一节），自动重试正好是它要挡的行为 → 停下
 *
 * 认不出的码当作不可重试：新服务端加了个码、老客户端不认识，
 * 停下来让玩家看见提示，比闷头重连一个永远不会成功的连接好。
 */
export function errorRetry(code: string): 'retry' | 'stop' {
  switch (code) {
    case 'ROOM_FULL':
    case 'INTERNAL_ERROR':
    case 'SLOW_CONNECTION':
    // 同凭据重连撞上旧连接还没关完的窗口时会收到它。旧连接一关就会 retire，
    // 那时再重登才能拿到最新存档（在旧连接还占着房间时放行，会 recover 到
    // 库里的旧档、随后被新连接覆盖 —— 那是真丢进度）。所以让客户端退避后
    // 再试，而不是把它当成永久失败当场停掉自动重连。
    case 'ALREADY_JOINED':
      return 'retry'
    default:
      return 'stop'
  }
}

/**
 * 状态在协议里的形态。`acc`（距下一跳的累积秒数）**不发**——
 * 客户端不预测伤害，它只需要 remain 画倒计时、mag 备用。见 shared/status.ts。
 */
export interface StatusNet {
  id: StatusId
  remain: number
  mag: number
  /**
   * 层数。目前只有追魂风箭会大于 1。
   * 这是第 1 轮 spec §10 里备案过的那次协议变更 —— 当时不做叠层的理由是
   * 「没有内容会叠层，那段代码只有单测跑过」，现在旋风箭需要它了。
   */
  stacks: number
}

// ---------- 客户端 → 服务器 ----------

export type ClientMsg =
  /** `ver` 缺省视为 1 —— 引入版本握手之前的客户端不会带它。见 PROTOCOL_VERSION */
  | { t: 'join'; token?: string; nickname: string; cls: ClassId; ver?: number }
  | { t: 'input'; inputs: Input[] }
  | { t: 'chat'; text: string }
  | { t: 'pickup'; dropId: string }
  | { t: 'useItem'; slot: number }
  /** 向货郎买。itemId 只可能是 STOCK 里的那几样，由协议层收窄 */
  | { t: 'shopBuy'; itemId: keyof typeof STOCK; count: number }
  /** 把背包第 slot 格卖给货郎 */
  | { t: 'shopSell'; slot: number; count: number }
  /** 穿上背包第 slot 格那件装备 */
  | { t: 'equip'; slot: number }
  /** 脱下某个部位 */
  | { t: 'unequip'; part: EquipPart }
  /** 在悬赏牌前接一张 */
  | { t: 'bountyTake'; id: BountyId }
  /** 在悬赏牌前交差 */
  | { t: 'bountyClaim' }
  /** 从脚下这座驿站发车去另一座。to 必须是**踏勘过**的那几座之一 */
  | { t: 'travel'; to: WaystationId }
  /** 收脚下这一处采集点 */
  | { t: 'gather'; id: string }
  /** 在铁匠面前打造一件。out 是配方 id（= 造出来那件东西的 itemId） */
  | { t: 'craft'; out: ItemId }
  /** 在自家地基上摆一栋。id 收窄到建筑目录，坐标是安全整数；能不能摆由服务端判 */
  | { t: 'homesteadPlace'; id: HomesteadBuildingId; gx: number; gy: number }
  /** 拆掉盖在 (gx, gy) 上的那栋 */
  | { t: 'homesteadRemove'; gx: number; gy: number }
  /** 升一格子上那栋 */
  | { t: 'homesteadUpgrade'; gx: number; gy: number }
  /** 买一次扩建（五铢从角色身上扣） */
  | { t: 'homesteadExpand' }
  /** 邀请某人组队 */
  | { t: 'partyInvite'; id: string }
  /** 接受收到的那封邀请 */
  | { t: 'partyAccept' }
  | { t: 'partyLeave' }
  /** 婉拒收到的组队邀请。没有拒绝路径的话邀请会一直挂在界面上 */
  | { t: 'partyDecline' }
  /** 向某人邀战（切磋） */
  | { t: 'duelRequest'; id: string }
  | { t: 'duelAccept' }
  | { t: 'duelDecline' }
  | { t: 'duelLeave' }

// ---------- 服务器 → 客户端 ----------

/** 所有玩家可见的公开字段 */
export interface PlayerNet {
  id: string
  nickname: string
  cls: ClassId
  x: number
  y: number
  vx: number
  vy: number
  facing: Facing
  hp: number
  maxHp: number
  level: number
  /**
   * 累计击杀数。**公开字段**：它是榜上那一列，人人都该看得到。
   * 只发这一项而不是整份 Stats —— 别人的阵亡次数不该被围观。
   */
  kills: number
  anim: AnimName
  dead: boolean
  /** 身上的异常。原来是 stun / slow 两个裸秒数，幅度表达不出来 */
  statuses: StatusNet[]
  /** 死亡时的复活倒计时（秒）；活着时为 0。客户端据此显示「Ns 后复活」 */
  respawn: number
}

/** 只发给玩家自己的私有字段 */
export interface SelfNet {
  exp: number
  expNext: number
  wuzhu: number
  attackCd: number
  /**
   * 每招各自的冷却剩余，下标 = 技能栏槽位。
   * **hasSkill 没了**：招式改成按等级解锁，skillsOf(cls, level) 是纯函数、
   * level 已经在 PlayerNet 里，所以已学招式不进协议 —— 和 attrsOf、A* 路径同一套论证。
   * 对照这个数组：冷却剩多少是服务端的账，推不出来，所以要发。
   */
  skillCds: number[]
  castRemain: number
  inventory: InventorySlot[]
  /**
   * 身上三个部位穿了什么。**必须发**——属性由 (cls, level) + 装备算出来，
   * 少了它客户端预测的攻速与伤害基数会和服务端不一样。
   * 这是「属性不进协议」那条唯一的例外，理由见 shared/equip.ts。
   */
  equipped: Equipped
  /** 手上那一张悬赏。**服务端的账**，客户端推不出来，所以要发 */
  bounty: BountyState | null
  /**
   * 踏勘过的驿站 id。同样是服务端的账（存档里的一列），推不出来。
   * 只发 id：名字、坐标、车费全在 WAYSTATIONS 那张静态表里，两端都有
   */
  visited: WaystationId[]
  /** 自己的家园布局。**服务端的账**：摆了什么、扩建几次客户端推不出来，所以要发。
   *  客户端只用它画家园页与地基预览，改动一律回服务端落库 */
  homestead?: HomesteadLayout
  /** 自己的完整战绩。榜上只要击杀数，那一项另走 PlayerNet */
  stats: Stats
  /**
   * 队友的 id（含自己）。没组队时是空数组，**不是只含自己的数组**——
   * 空数组直接表达「没组队」，UI 与分账都不用再判一次长度。
   * 只发 id：昵称在 `players` 里，同一个房间的玩家全在快照里。
   */
  party: string[]
  /** 收到的那封组队邀请是谁发的，没有是 null */
  invitedBy: string | null
  /** 正在和谁切磋，没有是 null */
  duelFoe: string | null
  /** 谁向我邀战，没有是 null */
  duelInvitedBy: string | null
  /**
   * 锁定的普攻目标与移动落点。只发给本人——别人不需要知道我在追谁。
   * 重连时客户端靠 moveTarget 重算 path（path 本身是派生状态，不进协议）。
   */
  targetId: string | null
  moveTarget: Waypoint | null
}

export interface MobNet {
  id: string
  type: MobType
  x: number
  y: number
  facing: Facing
  hp: number
  maxHp: number
  anim: AnimName
  dead: boolean
  /**
   * 怪身上的异常。**MobNet 原来完全没有这一类字段**，所以怪身上的减速、
   * 昏迷、追魂根本同步不到客户端——玩家只能看到血莫名在掉。
   * 击退硬直（hitstop）不在这里：它是物理表现，客户端也不预测怪。
   */
  statuses: StatusNet[]
  /** 守关精英。客户端据此加前缀、画大一圈，见 render/Actors.ts */
  elite: boolean
  /**
   * 重击的起手剩余秒数，没在起手是 0。**只有守关精英会大于 0**。
   * 客户端靠它画地上那个预警圈 —— 而「看得出、躲得开」正是这一招的全部理由。
   */
  windup: number
}

export interface DropNet {
  id: string
  itemId: ItemId
  count: number
  x: number
  y: number
}

/**
 * 阵法。客户端只需要位置、半径与**种类**就能把圈画对，伤害与倒计时是服务端的事。
 *
 * `kind` 是后加的：没有它，箭阵（自动炮台）与旋箭阵（踩上才响的绊索）
 * 在地上长得一模一样 —— 客户端一律画成「一圈插着的箭」，而那是箭阵的语言。
 * 两个机制完全不同的东西看起来一样，玩家没法从画面上分辨该不该躲。
 */
export interface FieldNet {
  id: string
  x: number
  y: number
  radius: number
  kind: 'arrow' | 'trap' | 'guard' | 'burn' | 'rain'
}

export interface ProjNet {
  id: string
  kind: ProjKind
  x: number
  y: number
}

/**
 * 一次出招。客户端据此播特效——特效几何一律由 `CLASSES[cls]` 的 AttackSpec 现算，
 * 所以这里只带「谁、用哪招、在哪、朝哪、落点」，不带半径之类的数值。
 * x / y 是玩家**圆心**（横版时代是包围盒左上角），与 PlayerNet.x/y 同一坐标系。
 * facing 是弧度。tx / ty 只有 ground_aoe 用得上——落点由玩家点击决定，
 * 客户端不能再从 facing 反推。
 * ground_aoe 的蓄气段不发事件（蓄气中 anim 为 'cast'，客户端自己画预警圈），
 * 这个事件只在真正落地判定的那一刻发出。
 */
export interface CastEvent {
  type: 'cast'
  playerId: string
  cls: ClassId
  /** 技能栏槽位；**普攻是 -1**。客户端据此从 CLASSES 取 spec 画特效 */
  slot: number
  x: number
  y: number
  facing: Facing
  tx?: number
  ty?: number
}

export type GameEvent =
  | { type: 'damage'; targetKind: 'mob' | 'player'; targetId: string; amount: number; x: number; y: number }
  | { type: 'heal'; targetId: string; amount: number; x: number; y: number }
  | { type: 'levelup'; playerId: string; level: number }
  | { type: 'death'; kind: 'mob' | 'player'; id: string }
  | { type: 'notice'; playerId: string; text: string }
  | { type: 'drop'; dropId: string; itemId: ItemId; x: number; y: number }
  /**
   * 自动拾取成功了。客户端据此播音效 —— 那件东西是服务端替它捡的，
   * 本地没有一个「按下 C」的时刻可以就地出声。
   *
   * **手动拾取不发这条**：客户端在按键那一刻已经本地播过了（见 tryPickup），
   * 两边都发就是双响。
   */
  | { type: 'pickup'; playerId: string; dropId: string; itemId: ItemId }
  /**
   * 守关精英的重击落地。客户端据此播冲击波。
   * 带上半径而不是让客户端查常量：这一条和 CastEvent 的取舍不同 ——
   * 那边的几何由 CLASSES 现算（招式表两端都有），而重击的半径只有一个数，
   * 发过来比在两处各写一份 import 干净。
   */
  | { type: 'slam'; mobId: string; x: number; y: number; radius: number }
  | CastEvent

export type ServerMsg =
  /**
   * `ver` 是**服务端**的协议版本。客户端据此判断自己是不是比服务端老一截，
   * 并在提示里说得出「刷新一下」而不是只报一个数字。
   */
  | { t: 'welcome'; playerId: string; token: string; mapId: string; tickRate: number; ver: number }
  | {
      t: 'snapshot'
      tick: number
      ackSeq: number
      self: SelfNet
      players: PlayerNet[]
      mobs: MobNet[]
      drops: DropNet[]
      projectiles: ProjNet[]
      fields: FieldNet[]
      /**
       * **正在冷却**的采集点 id。只发这几个 ——
       * 四十四处里绝大多数时候都长着，发「长着的」等于每 tick 重复一份静态表。
       * 客户端默认全长着，收到谁在冷却就把谁画成空的。同样按视野裁。
       */
      gathered: string[]
    }
  | { t: 'chat'; playerId: string; nickname: string; text: string }
  /**
   * 本 tick 产生的全部事件，**一 tick 一条**。
   *
   * 原来是一条事件一条消息（`{ t: 'event'; ev }`），于是序列化与 `ws.send`
   * 的次数都是「事件数 × 人数」—— 一次八人混战每秒六千多次。批量之后
   * 序列化降到每 tick 一次（`Room.broadcast` 只 stringify 一遍），
   * send 降到每 tick 一人一次。
   *
   * 空数组不发。客户端按顺序遍历，语义和一条条收到时完全一样。
   */
  | { t: 'events'; evs: GameEvent[] }
  | { t: 'error'; code: string; message: string }

// ---------- 校验 ----------

const NICKNAME_RE = new RegExp(`^[\\u4e00-\\u9fa5A-Za-z0-9_]{1,${NICKNAME_MAX}}$`)
// C1 控制字符（80–9f）和 C0 一样不可见，渲染出来只会占一个空白位
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f]/g
/**
 * 双向文本的方向控制字符（LRM/RLM/ALM、嵌入、覆盖、隔离、BOM）。
 * 它们不改写内容，只改写**显示顺序**：一条聊天消息用 U+202E 就能让后半段
 * 倒过来显示，读起来像另一句话。聊天框由 Phaser Text 直接绘制、不经 HTML
 * 转义，所以这些字符照样生效，必须在协议层就剥掉。
 *
 * 不剥 ZWNJ/ZWJ（200C/200D）：波斯语、阿拉伯语和部分印度文字靠它们组词。
 */
// 200b 是零宽空格：不可见却悄悄隔开两个字，聊天里最常见的一种脏字符
const BIDI_RE = /[\u200b\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069\ufeff]/g
const MAX_INPUTS_PER_MSG = 60

export function validNickname(s: unknown): s is string {
  return typeof s === 'string' && NICKNAME_RE.test(s)
}

/**
 * 这一帧是不是「清洗后为空的聊天」。
 *
 * parseClientMsg 把这种消息判为非法（协议语义不变，测试也这么要求），
 * 但连接层不该因此 reject + 关 socket —— 玩家误粘一行空白就掉线太重了。
 * 先认出这一类，交给连接层当无操作丢掉；其余非法消息照旧拒绝。
 */
export function isEmptyChatFrame(raw: string): boolean {
  try {
    const o = JSON.parse(raw) as unknown
    if (!o || typeof o !== 'object' || Array.isArray(o)) return false
    const m = o as Record<string, unknown>
    return m.t === 'chat' && typeof m.text === 'string' && sanitizeChat(m.text).length === 0
  } catch {
    return false
  }
}

export function sanitizeChat(s: string): string {
  const cut = s
    .replace(BIDI_RE, '')
    .replace(CONTROL_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CHAT_MAX_LEN)
  // slice 按 UTF-16 码元数截，恰好切在一个 emoji 的两个代理项之间时
  // 会留下半个代理项，Phaser 画出来是替换字符。孤立的低位代理项（开头或
  // 中间）同样画坏，原来只扫了末尾的高位那一种。这里逐码元走一遍，
  // 成对的代理项原样保留，任何落单的都丢掉 —— 宁可短一格也不画坏。
  return dropLoneSurrogates(cut)
}

function dropLoneSurrogates(s: string): string {
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    if (c >= 0xD800 && c <= 0xDBFF) {
      const next = s.charCodeAt(i + 1)
      if (next >= 0xDC00 && next <= 0xDFFF) {
        out += s[i] + s[i + 1]
        i++
      }
      continue
    }
    if (c >= 0xDC00 && c <= 0xDFFF) continue
    out += s[i]
  }
  return out
}

/**
 * 买卖数量。上界 99 是拍的，作用是让「一次交易」的规模有个头——
 * 没有上界的话一条消息就能要求成交两百万件，光算钱不会出错，
 * 但背包与提示文本要为一个不可能发生的量级留后路。
 */
function shopCount(v: unknown): number | null {
  if (!Number.isInteger(v)) return null
  const n = v as number
  return n >= 1 && n <= 99 ? n : null
}

/** 有限数字才收。字符串、NaN、Infinity 一律拒——它们会把寻路和位置一起毒掉 */
function finiteNum(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null
}

function parseCommand(v: unknown): Command | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  switch (o.type) {
    case 'moveTo': {
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      if (x === null || y === null) return null
      return { type: 'moveTo', x, y }
    }
    case 'attackTarget': {
      if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null
      return { type: 'attackTarget', id: o.id }
    }
    case 'cast': {
      // slot 是不受信任的输入，边界检查放在协议层。
      // 模拟层再查「这一槽学了没有、CD 走完了没有」——那是游戏规则，两层职责不同。
      // 用 MAX_SKILL_SLOTS 而不是某个职业的实际招式数：协议层不该知道职业
      if (!Number.isInteger(o.slot)) return null
      const slot = o.slot as number
      if (slot < 0 || slot >= MAX_SKILL_SLOTS) return null
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      // 自动锁定带来的目标。规格与 attackTarget.id 一致；不合法**当没带**
      // 而不是拒掉整条命令 —— 与下面 x/y 的处理同一个态度
      const id = typeof o.targetId === 'string' && o.targetId.length > 0
        && o.targetId.length <= 64 ? o.targetId : undefined
      // 只给一半坐标当作不带落点，不算非法——不需要瞄的招式本来就没有落点
      if (x === null || y === null) {
        return id === undefined ? { type: 'cast', slot } : { type: 'cast', slot, targetId: id }
      }
      return id === undefined
        ? { type: 'cast', slot, x, y }
        : { type: 'cast', slot, x, y, targetId: id }
    }
    case 'stop':
      return { type: 'stop' }
    default:
      return null
  }
}

function parseInput(v: unknown): Input | null {
  if (typeof v !== 'object' || v === null) return null
  const o = v as Record<string, unknown>
  // **上界用 MAX_INPUT_SEQ 而不是 MAX_SAFE_INTEGER**：接近安全整数上界的
  // 包照样能把 lastSeqAccepted 顶到顶格，之后每个正常 seq 都 <= 它、全被
  // 当成旧包丢掉 —— 一次坏输入就把连接砖掉。超界的帧按非法消息断连，
  // 让客户端重连后从 0 重新计数。1e308 那种值同理。
  if (!Number.isInteger(o.seq) || (o.seq as number) < 0
    || (o.seq as number) >= MAX_INPUT_SEQ) return null
  const seq = o.seq as number
  // 绝大多数子步没有命令，缺字段与显式 null 等价
  if (o.cmd === null || o.cmd === undefined) return { seq, cmd: null }
  const cmd = parseCommand(o.cmd)
  if (!cmd) return null
  return { seq, cmd }
}

/**
 * 把一条原始 WS 文本解析成受信任的 ClientMsg。
 * 任何不符合形状的输入一律返回 null —— 调用方据此丢弃或断连。
 */
/** 家园格坐标：先要求 number（isSafeInteger 不会把 unknown 收窄），再要求安全整数 */
const safeCell = (v: unknown): number | null =>
  typeof v === 'number' && Number.isSafeInteger(v) ? v : null

export function parseClientMsg(raw: string): ClientMsg | null {
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const o = v as Record<string, unknown>

  switch (o.t) {
    case 'join': {
      if (!validNickname(o.nickname)) return null
      if (!isClassId(o.cls)) return null
      // ver 是不受信任的输入。**不合法当作没带**（= 版本 1）而不是拒掉整条
      // join —— 与下面 cast 里 targetId 的处理同一个态度：一个说不清的可选
      // 字段不该让一个本来合法的入场请求变成「消息格式非法」
      const ver = Number.isInteger(o.ver) && (o.ver as number) > 0
        ? (o.ver as number)
        : undefined
      const msg: ClientMsg = {
        t: 'join', nickname: o.nickname, cls: o.cls, ...(ver !== undefined ? { ver } : {}),
      }
      if (typeof o.token === 'string' && o.token.length > 0 && o.token.length <= 64) {
        return { ...msg, token: o.token }
      }
      return msg
    }
    case 'input': {
      if (!Array.isArray(o.inputs)) return null
      if (o.inputs.length === 0 || o.inputs.length > MAX_INPUTS_PER_MSG) return null
      const inputs: Input[] = []
      for (const item of o.inputs) {
        const parsed = parseInput(item)
        if (!parsed) return null
        inputs.push(parsed)
      }
      return { t: 'input', inputs }
    }
    case 'chat': {
      if (typeof o.text !== 'string') return null
      const text = sanitizeChat(o.text)
      if (text.length === 0) return null
      return { t: 'chat', text }
    }
    case 'pickup': {
      if (typeof o.dropId !== 'string' || o.dropId.length === 0 || o.dropId.length > 64) return null
      return { t: 'pickup', dropId: o.dropId }
    }
    case 'useItem': {
      if (!Number.isInteger(o.slot)) return null
      const slot = o.slot as number
      if (slot < 0 || slot >= INVENTORY_SLOTS) return null
      return { t: 'useItem', slot }
    }
    case 'shopBuy': {
      // itemId 是不受信任的字符串。**必须先收窄再查表**，否则
      // `STOCK['__proto__']` 这类取值会拿到一个非 undefined 的东西
      if (!isStockItem(o.itemId)) return null
      const count = shopCount(o.count)
      if (count === null) return null
      return { t: 'shopBuy', itemId: o.itemId, count }
    }
    case 'shopSell': {
      if (!Number.isInteger(o.slot)) return null
      const slot = o.slot as number
      if (slot < 0 || slot >= INVENTORY_SLOTS) return null
      const count = shopCount(o.count)
      if (count === null) return null
      return { t: 'shopSell', slot, count }
    }
    case 'equip': {
      if (!Number.isInteger(o.slot)) return null
      const slot = o.slot as number
      if (slot < 0 || slot >= INVENTORY_SLOTS) return null
      return { t: 'equip', slot }
    }
    case 'unequip': {
      // part 是不受信任的字符串，收窄到三个部位名之一
      if (!isEquipPart(o.part)) return null
      return { t: 'unequip', part: o.part }
    }
    case 'bountyTake': {
      if (!isBountyId(o.id)) return null
      return { t: 'bountyTake', id: o.id }
    }
    case 'bountyClaim':
      return { t: 'bountyClaim' }
    case 'travel': {
      // to 是不受信任的字符串。**先收窄再查表**，否则 '__proto__' 这类取值
      // 会拿到一个非 undefined 的东西 —— 和 shopBuy 的 itemId 同一个坑
      if (!isWaystationId(o.to)) return null
      return { t: 'travel', to: o.to }
    }
    case 'gather': {
      if (!isGatherId(o.id)) return null
      return { t: 'gather', id: o.id }
    }
    case 'craft': {
      if (!isRecipeId(o.out)) return null
      return { t: 'craft', out: o.out }
    }
    case 'homesteadPlace': {
      if (!isBuildingId(o.id)) return null
      // 坐标必须是安全整数：小数 / NaN / 字符串会让格子索引静默失配
      const gx = safeCell(o.gx)
      const gy = safeCell(o.gy)
      if (gx === null || gy === null) return null
      return { t: 'homesteadPlace', id: o.id, gx, gy }
    }
    case 'homesteadRemove':
    case 'homesteadUpgrade': {
      const gx = safeCell(o.gx)
      const gy = safeCell(o.gy)
      if (gx === null || gy === null) return null
      return { t: o.t, gx, gy }
    }
    case 'homesteadExpand':
      return { t: 'homesteadExpand' }
    case 'partyInvite': {
      if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null
      return { t: 'partyInvite', id: o.id }
    }
    case 'partyAccept':
      return { t: 'partyAccept' }
    case 'partyLeave':
      return { t: 'partyLeave' }
    case 'partyDecline':
      return { t: 'partyDecline' }
    case 'duelRequest': {
      if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null
      return { t: 'duelRequest', id: o.id }
    }
    case 'duelAccept':
      return { t: 'duelAccept' }
    case 'duelDecline':
      return { t: 'duelDecline' }
    case 'duelLeave':
      return { t: 'duelLeave' }
    default:
      return null
  }
}
