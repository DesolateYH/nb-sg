import { maxHpOf, powerOf, sumAttrs, ZERO_ATTRS, type Attrs } from './attrs'
import type { StatusApply } from './status'

/**
 * 宠物 / 召唤兽系统的图鉴地基。
 *
 * **出处边界**：官方资料只核实了「召唤物存在且是技能生成的临时实体」
 * （docs/superpowers/reference/qq-sanguo-official-data.md 第 3.4 节），
 * 血量 / 成长 / 稀有度一律未公布。下面六只兽的意象取自官方灵体关键词
 * （鲲、灵蝶、雪铃、巨钟、鸾、龟），**所有数值都是 demo 自创**。
 * 后续每一条派生规则都必须注明是照官方规则还是 demo 自创。
 */

/** 宠物的五行意象。demo 自创的分类维度，官方只给了灵体形象没有属性表 */
export type PetElement = 'shui' | 'mu' | 'bing' | 'jin' | 'huo' | 'tu'

export type PetId = 'kun' | 'lingdie' | 'xueling' | 'juzhong' | 'luanniao' | 'xuangui'

export interface PetSpecies {
  readonly id: PetId
  readonly name: string
  readonly element: PetElement
  /** 1–5，越大越稀有。demo 自创 */
  readonly rarity: number
  /** 1 级属性向量。demo 自创 */
  readonly base: Readonly<Attrs>
  /** 每级成长。demo 自创 */
  readonly growth: Readonly<Attrs>
  /** 进化后的形态；null = 终点形态。demo 自创 */
  readonly evolveTo: PetId | null
  /** 达到该级才进化；0 = 不进化。demo 自创 */
  readonly evolveAt: number
}

/** 等级上限。demo 自创：官方资料没有宠物等级表 */
export const PET_MAX_LEVEL = 30

/** demo 自创：灵兽图鉴。六只，一只一个五行意象，不重复 */
export const PET_SPECIES: Readonly<Record<PetId, PetSpecies>> = {
  kun: {
    id: 'kun', name: '灵鲲', element: 'shui', rarity: 4,
    base: { wuli: 6, zhili: 10, tizhi: 14, minjie: 5 },
    growth: { wuli: 1, zhili: 2, tizhi: 3, minjie: 1 },
    evolveTo: null, evolveAt: 0,
  },
  lingdie: {
    id: 'lingdie', name: '灵蝶', element: 'mu', rarity: 2,
    base: { wuli: 2, zhili: 9, tizhi: 8, minjie: 10 },
    growth: { wuli: 0, zhili: 2, tizhi: 1, minjie: 2 },
    evolveTo: 'xueling', evolveAt: 12,
  },
  xueling: {
    id: 'xueling', name: '雪铃', element: 'bing', rarity: 3,
    base: { wuli: 3, zhili: 11, tizhi: 9, minjie: 7 },
    growth: { wuli: 1, zhili: 2, tizhi: 2, minjie: 1 },
    evolveTo: 'kun', evolveAt: 20,
  },
  juzhong: {
    id: 'juzhong', name: '巨钟', element: 'jin', rarity: 4,
    base: { wuli: 12, zhili: 3, tizhi: 18, minjie: 2 },
    growth: { wuli: 2, zhili: 1, tizhi: 3, minjie: 0 },
    evolveTo: null, evolveAt: 0,
  },
  luanniao: {
    id: 'luanniao', name: '鸾鸟', element: 'huo', rarity: 3,
    base: { wuli: 9, zhili: 6, tizhi: 10, minjie: 9 },
    growth: { wuli: 2, zhili: 1, tizhi: 2, minjie: 2 },
    evolveTo: null, evolveAt: 0,
  },
  xuangui: {
    id: 'xuangui', name: '玄龟', element: 'tu', rarity: 2,
    base: { wuli: 7, zhili: 4, tizhi: 20, minjie: 2 },
    growth: { wuli: 1, zhili: 1, tizhi: 4, minjie: 0 },
    evolveTo: 'juzhong', evolveAt: 15,
  },
}

export const PET_IDS = Object.keys(PET_SPECIES) as PetId[]

/** 兜底条目：全零、不可召唤，专门给未知 id 一个安全形状。哨兵 id 不在图鉴里 */
export const UNKNOWN_PET: PetSpecies = Object.freeze({
  id: 'unknown' as PetId,
  name: '',
  element: 'tu' as PetElement,
  rarity: 0,
  base: Object.freeze({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }),
  growth: Object.freeze({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }),
  evolveTo: null,
  evolveAt: 0,
})

for (const v of Object.values(PET_SPECIES)) {
  Object.freeze(v.base)
  Object.freeze(v.growth)
  Object.freeze(v)
}
Object.freeze(PET_SPECIES)
Object.freeze(PET_IDS)

export function isPetId(v: unknown): v is PetId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(PET_SPECIES, v)
}

/** 查表。未知 id 返回 null，让调用方显式决定怎么兜底 */
export function petOf(id: unknown): PetSpecies | null {
  return isPetId(id) ? PET_SPECIES[id] : null
}

/** 进化结果。form 是哨兵 'unknown' 时 stage 为 0，表示这条链根本不存在 */
export interface PetEvolution {
  readonly form: PetId | 'unknown'
  readonly stage: number
}

/**
 * 当前形态与阶段。demo 自创：官方只证实召唤物存在，进化链与门槛都查不到。
 * 最多走 3 跳，防 table 被改坏成环时死循环；等级非有限按 1 级处理。
 */
export function petEvolutionOf(id: unknown, level: number): PetEvolution {
  const first = petOf(id)
  if (!first) return { form: 'unknown', stage: 0 }
  const lv = Number.isFinite(level) ? level : 1
  let form: PetId = first.id
  let stage = 1
  for (let hop = 0; hop < 3; hop++) {
    const cur = PET_SPECIES[form]
    if (!cur.evolveTo || cur.evolveAt <= 0 || lv < cur.evolveAt) break
    form = cur.evolveTo
    stage += 1
  }
  return { form, stage }
}

/**
 * 宠物某等级的四条属性。**派生值不进协议也不进存档**——id 与等级都是已知输入，
 * 两端各算一次必然同值（和 attrsOf / 路径同一套论证）。
 * 已进化则按最终形态的 base/growth 派生，于是进化那一级属性会跳一档。
 */
export function petAttrsAtLevel(id: unknown, level: number): Attrs {
  const evo = petEvolutionOf(id, level)
  if (evo.stage === 0) return { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }
  const s = PET_SPECIES[evo.form as PetId]
  const lv = Number.isFinite(level) ? level : 1
  // 先夹再减一：等级 0 / 负数 / NaN 都退回 1 级，不会算出负成长
  const n = Math.max(0, Math.min(PET_MAX_LEVEL, Math.floor(lv)) - 1)
  return {
    wuli: s.base.wuli + s.growth.wuli * n,
    zhili: s.base.zhili + s.growth.zhili * n,
    tizhi: s.base.tizhi + s.growth.tizhi * n,
    minjie: s.base.minjie + s.growth.minjie * n,
  }
}

/** 捕捉用的诱饵。demo 自创：官方没有任何捕获率或道具资料 */
export type PetBait = 'none' | 'basic' | 'fine'

/**
 * 捕捉成功率（整数百分比）。demo 自创公式：
 * `70 − 稀有度×10 + (见闻等级 − 野怪等级)×2 + 诱饵加成`。
 * 未知 id 按最稀有（5）处理，诱饵认不出按 none，非有限等级按 1 级。
 * 恒定夹在 [5,95] —— 再高的等级差也不能 100% 白拿，再差也不能完全没机会。
 */
export function captureChanceOf(
  id: unknown, seekerLevel: number, wildLevel: number, bait: unknown,
): number {
  const s = petOf(id)
  const rarity = s ? s.rarity : 5
  const sl = Number.isFinite(seekerLevel) ? seekerLevel : 1
  const wl = Number.isFinite(wildLevel) ? wildLevel : 1
  // 先夹等级差再乘系数：1e308 - (-1e308) 会溢出成 Infinity，
  // 若等到最后才判非有限，就会把「等级碾压」误判成「最难抓」。
  // 差为正说明见闻方更强，溢出时也按最大正差处理。
  const diff = sl - wl
  const capped = Number.isFinite(diff)
    ? Math.max(-1000, Math.min(1000, diff))
    : (sl > wl ? 1000 : -1000)
  const bonus = bait === 'fine' ? 30 : bait === 'basic' ? 15 : 0
  const raw = Math.round(70 - rarity * 10 + capped * 2 + bonus)
  return Math.max(5, Math.min(95, raw))
}

/**
 * 用一次 0..99 的随机投点判定是否捕获。成功条件是「投点 < 成功率」。
 * 越界投点按 [0,99] 夹取，非有限投点或成功率一律判失败（宁可不给也不白送）。
 */
export function captureRoll(chance: number, roll: number): boolean {
  if (!Number.isFinite(chance) || !Number.isFinite(roll)) return false
  const c = Math.max(0, Math.min(100, chance))
  const r = Math.max(0, Math.min(99, Math.floor(roll)))
  return r < c
}

/**
 * 宠物技能。招式名取官方召唤物 / 状态意象（铃鸣、灵脉、幻梦、摄魂等），
 * **倍率、CD、状态时长全是 demo 自创**——官方只核实了召唤物存在，细节查不到。
 */
export type PetSkillId =
  | 'lingming' | 'lingmai' | 'huameng'
  | 'kunyue' | 'haolan' | 'xueyu' | 'zhongming' | 'lianhuo' | 'xuanjia'

export type PetSkillTrigger = 'attack' | 'periodic' | 'hurt'

export interface PetSkill {
  readonly id: PetSkillId
  readonly name: string
  /** 触发时机。demo 自创 */
  readonly trigger: PetSkillTrigger
  /** 相对宠物普攻的伤害倍率。demo 自创 */
  readonly mult: number
  /** 内置冷却秒数。demo 自创 */
  readonly cd: number
  /** 命中时挂的状态，复用既有 StatusApply 通道 */
  readonly applies: readonly StatusApply[]
}

export const PET_SKILLS: Readonly<Record<PetSkillId, PetSkill>> = {
  lingming: { id: 'lingming', name: '铃鸣', trigger: 'attack', mult: 1, cd: 3, applies: Object.freeze([]) },
  lingmai: {
    id: 'lingmai', name: '灵脉', trigger: 'attack', mult: 1.3, cd: 6,
    applies: Object.freeze([{ id: 'jiansu', duration: 2, mag: 20 }]),
  },
  huameng: {
    id: 'huameng', name: '幻梦', trigger: 'hurt', mult: 0.8, cd: 10,
    applies: Object.freeze([{ id: 'huanmeng', duration: 2 }]),
  },
  kunyue: { id: 'kunyue', name: '鲲跃', trigger: 'attack', mult: 1.6, cd: 8, applies: Object.freeze([]) },
  haolan: {
    id: 'haolan', name: '浩澜', trigger: 'periodic', mult: 2, cd: 14,
    applies: Object.freeze([{ id: 'jiansu', duration: 3, mag: 30 }]),
  },
  xueyu: {
    id: 'xueyu', name: '雪域', trigger: 'attack', mult: 1.2, cd: 5,
    applies: Object.freeze([{ id: 'jiansu', duration: 2, mag: 20 }]),
  },
  zhongming: {
    id: 'zhongming', name: '钟鸣', trigger: 'attack', mult: 1.4, cd: 7,
    applies: Object.freeze([{ id: 'xuanyun', duration: 1.5 }]),
  },
  lianhuo: {
    id: 'lianhuo', name: '连火', trigger: 'attack', mult: 1.3, cd: 5,
    applies: Object.freeze([{ id: 'zhongdu', duration: 4, mag: 5 }]),
  },
  xuanjia: {
    id: 'xuanjia', name: '玄甲', trigger: 'hurt', mult: 0.6, cd: 9,
    applies: Object.freeze([{ id: 'xiandun', duration: 3, mag: 20 }]),
  },
}

/** 每只兽的技能池，按进化阶段从头解锁。demo 自创 */
const PET_SKILL_POOL: Readonly<Record<PetId, readonly PetSkillId[]>> = {
  kun: Object.freeze(['kunyue', 'haolan']),
  lingdie: Object.freeze(['lingming', 'lingmai', 'huameng']),
  xueling: Object.freeze(['xueyu']),
  juzhong: Object.freeze(['zhongming']),
  luanniao: Object.freeze(['lianhuo']),
  xuangui: Object.freeze(['xuanjia']),
}
const NO_SKILLS: readonly PetSkill[] = Object.freeze([])

for (const s of Object.values(PET_SKILLS)) {
  // 连 applies 里的状态模板一起冻结：只冻数组的话，调用方仍能改
  // applies[0].mag，把共享模板改坏，之后每次技能命中都挂错状态。
  for (const a of s.applies) Object.freeze(a)
  Object.freeze(s)
}
Object.freeze(PET_SKILLS)
Object.freeze(PET_SKILL_POOL)

/** 该形态在阶段 stage 已解锁的技能。未知 id / stage<=0 返回空数组 */
export function petSkillsOf(id: unknown, stage: number): readonly PetSkill[] {
  if (!isPetId(id) || !Number.isFinite(stage) || stage <= 0) return NO_SKILLS
  const pool = PET_SKILL_POOL[id]
  const n = Math.min(pool.length, Math.floor(stage))
  if (n <= 0) return NO_SKILLS
  const out: PetSkill[] = []
  for (let i = 0; i < n; i++) out.push(PET_SKILLS[pool[i]])
  return Object.freeze(out)
}

/**
 * 挑一招可以放的技能：触发条件匹配且冷却走完。
 * 多招符合时按解锁顺序取第一招。**不碰随机、不碰时钟**——petCombat 层再决定伤害。
 */
export function pickPetSkill(
  id: unknown, stage: number, trigger: PetSkillTrigger, cds?: Record<string, number> | null,
): PetSkill | null {
  for (const s of petSkillsOf(id, stage)) {
    if (s.trigger !== trigger) continue
    const remain = cds && Number.isFinite(cds[s.id]) ? cds[s.id] : 0
    if (remain > 0) continue
    return s
  }
  return null
}

/** 出战 AI 的四种意图。**全是 demo 自创**——官方没有任何宠物 AI 资料 */
export type PetAIAction = 'follow' | 'approach' | 'attack' | 'retreat'

export interface PetAIEnemy {
  readonly id: string
  readonly x: number
  readonly y: number
  readonly hp: number
}

/** AI 只吃这一份只读快照，不碰地图、不碰随机、不碰时钟 */
export interface PetAIInput {
  readonly x: number
  readonly y: number
  readonly hp: number
  readonly maxHp: number
  readonly ownerX: number
  readonly ownerY: number
  readonly enemies: readonly PetAIEnemy[]
}

export interface PetAIDecision {
  readonly action: PetAIAction
  readonly targetId: string | null
  /** 要去的位置：跟随/回撤是主人位置，接近/攻击是目标位置 */
  readonly tx: number
  readonly ty: number
}

const PET_LEASH = 240
const PET_AGGRO = 320
const PET_ATTACK_RANGE = 90
const PET_RETREAT_RATIO = 0.3

const num = (v: unknown, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback

/**
 * 纯决策：残血优先回撤，其次别越过牵绳距离，再按最近的活怪决定接近还是攻击。
 * 没有有效目标就跟随主人。非法输入一律退化成跟随，不抛异常也不返回 NaN 坐标。
 */
/** 元素被动映射。demo 自创：官方没有宠物属性表 */
const PET_ELEMENT_BONUS: Readonly<Record<PetElement, Readonly<Attrs>>> = {
  shui: Object.freeze({ wuli: 0, zhili: 2, tizhi: 1, minjie: 0 }),
  mu: Object.freeze({ wuli: 0, zhili: 0, tizhi: 1, minjie: 2 }),
  bing: Object.freeze({ wuli: 0, zhili: 2, tizhi: 0, minjie: 1 }),
  jin: Object.freeze({ wuli: 2, zhili: 0, tizhi: 1, minjie: 0 }),
  huo: Object.freeze({ wuli: 2, zhili: 0, tizhi: 0, minjie: 1 }),
  tu: Object.freeze({ wuli: 0, zhili: 0, tizhi: 3, minjie: 0 }),
}
Object.freeze(PET_ELEMENT_BONUS)

/**
 * 宠物给主人的被动属性增量。产物是 Attrs，直接复用人物属性的加法通道；
 * **不进协议也不进存档**——(宠物 id, 等级, 阶段) 都是已知输入，两端各算同值。
 * 每 10 级、每个进化阶段各加一档；1 级 1 阶段没有加成。
 */
export function petPassiveAttrsOf(id: unknown, level: number, stage: number): Attrs {
  const s = petOf(id)
  if (!s) return { ...ZERO_ATTRS }
  const lv = Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(num(level, 1))))
  const st = Math.max(1, Math.min(3, Math.floor(num(stage, 1))))
  const scale = Math.floor((lv - 1) / 10) + (st - 1)
  const b = PET_ELEMENT_BONUS[s.element]
  return {
    wuli: b.wuli * scale,
    zhili: b.zhili * scale,
    tizhi: b.tizhi * scale,
    minjie: b.minjie * scale,
  }
}

/** 把宠物被动加到人物属性上。返回新对象，绝不改传入的 owner */
export function withPetPassive(owner: Attrs, pet: Attrs | null | undefined): Attrs {
  return sumAttrs(owner, pet ?? ZERO_ATTRS)
}

export function petDecide(input: PetAIInput): PetAIDecision {
  const src = input && typeof input === 'object' ? input : null
  const px = num(src?.x, 0)
  const py = num(src?.y, 0)
  const ox = num(src?.ownerX, px)
  const oy = num(src?.ownerY, py)
  const follow = (): PetAIDecision => ({ action: 'follow', targetId: null, tx: ox, ty: oy })
  const maxHp = num(src?.maxHp, 0)
  // maxHp<=0 是坏数据：与其算出 NaN 血量比被判成残血回撤，不如安全地跟随
  if (!src || maxHp <= 0) return follow()
  const hp = num(src?.hp, 0)
  if (hp / maxHp < PET_RETREAT_RATIO) {
    return { action: 'retreat', targetId: null, tx: ox, ty: oy }
  }
  if (Math.hypot(ox - px, oy - py) > PET_LEASH) return follow()

  let best: PetAIEnemy | null = null
  let bestD = Infinity
  const enemies = Array.isArray(src.enemies) ? src.enemies : []
  for (const e of enemies) {
    if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.y)
      || !Number.isFinite(e.hp) || e.hp <= 0) continue
    const d = Math.hypot(e.x - px, e.y - py)
    if (d < bestD) {
      bestD = d
      best = e
    }
  }
  if (!best || bestD > PET_AGGRO) return follow()
  return {
    action: bestD <= PET_ATTACK_RANGE ? 'attack' : 'approach',
    targetId: best.id,
    tx: best.x,
    ty: best.y,
  }
}

/**
 * 一只宠物的实例状态。这是**纯数据对象**，不挂到 PlayerState 上——
 * 协议字段和存档结构的新增属于 tier 4，本批不碰（见 DEFERRED.md）。
 */
export interface PetInstance {
  readonly ownerId: string
  readonly id: PetId
  readonly level: number
  readonly exp: number
  readonly hp: number
  readonly active: boolean
  readonly nick: string
}

/** 当前形态与阶段都从 (id, level) 派生，不另存一份免得两者打架 */
export function petFormOf(pet: PetInstance): PetId | 'unknown' {
  return petEvolutionOf(pet?.id, pet?.level).form
}

export function petStageOf(pet: PetInstance): number {
  return petEvolutionOf(pet?.id, pet?.level).stage
}

/** 宠物血上限复用人物那条公式：40 + 体质 × 5。demo 自创：官方没有宠物血量 */
export function petMaxHp(pet: PetInstance): number {
  return maxHpOf(petAttrsAtLevel(pet?.id, pet?.level))
}

/** 升下一级需要的经验。demo 自创 */
export function petExpToNext(pet: PetInstance): number {
  const lv = Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(num(pet?.level, 1))))
  return 20 + lv * 10
}

/** 新建实例。未知 id 返回 null，调用方必须显式处理 */
export function newPetInstance(
  ownerId: string, id: unknown, level = 1, nick?: string,
): PetInstance | null {
  const s = petOf(id)
  if (!s) return null
  const lv = Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(num(level, 1))))
  const fresh: PetInstance = {
    ownerId: typeof ownerId === 'string' ? ownerId : '',
    id: s.id,
    level: lv,
    exp: 0,
    hp: 0,
    active: false,
    nick: typeof nick === 'string' && nick.length > 0 ? nick : s.name,
  }
  return { ...fresh, hp: petMaxHp(fresh) }
}

/** 出战 / 休息切换。返回新对象，不改原实例 */
export function setPetActive(pet: PetInstance, active: boolean): PetInstance {
  return { ...pet, active: active === true }
}

/**
 * 加经验，够一级升一级；升级时血上限的增量也补进当前血。
 * 封顶后经验清零。非正 / 非有限经验原样返回同一个对象。
 */
export function gainPetExp(pet: PetInstance, amount: number): PetInstance {
  if (!pet || !Number.isFinite(amount) || amount <= 0) return pet
  let level = pet.level
  let exp = pet.exp + amount
  let hp = pet.hp
  // 有界循环：表被改坏或经验极大时也不会卡死
  for (let guard = 0; guard <= PET_MAX_LEVEL && level < PET_MAX_LEVEL; guard++) {
    if (exp < 20 + level * 10) break
    exp -= 20 + level * 10
    const before = petMaxHp({ ...pet, level })
    level += 1
    const after = petMaxHp({ ...pet, level })
    hp = Math.min(after, hp + Math.max(0, after - before))
  }
  return { ...pet, level, exp: level >= PET_MAX_LEVEL ? 0 : exp, hp }
}

/** 宠物吃哪条主属性：金/火意象走武力，其余走智力。demo 自创 */
export function petDamageTypeOf(id: unknown): 'phys' | 'magic' {
  const s = petOf(id)
  if (!s) return 'magic'
  return s.element === 'jin' || s.element === 'huo' ? 'phys' : 'magic'
}

/** 结算端只要目标 id 与防御，具体伤害由这里现算 */
export interface PetCombatTarget {
  readonly id: string
  readonly def: number
}

/**
 * 一次宠物攻击的伤害。demo 自创：`round(主属性 × 技能倍率 × 1.5 − 防御 × 0.5)`，
 * 下限 1。产物只是一个数字，调用方可直接走既有 damage 事件通道，
 * **不需要新增协议字段**。
 */
export function petAttackDamage(
  pet: PetInstance, target: PetCombatTarget, skill?: PetSkill | null,
): number {
  if (!pet || !isPetId(pet.id)) return 0
  const attrs = petAttrsAtLevel(pet.id, pet.level)
  const power = powerOf(attrs, petDamageTypeOf(pet.id))
  const mult = skill && Number.isFinite(skill.mult) && skill.mult > 0 ? skill.mult : 1
  const def = target && Number.isFinite(target.def)
    ? Math.max(0, Math.min(1e6, target.def))
    : 0
  const raw = Math.round(power * mult * 1.5 - def * 0.5)
  return Math.max(1, Number.isFinite(raw) ? raw : 1)
}

/** 宠物受击。血量夹在 [0, 血上限]；非法伤害原样返回同一个对象 */
export function petReceiveDamage(pet: PetInstance, amount: number): PetInstance {
  if (!pet || !Number.isFinite(amount) || amount <= 0) return pet
  const max = petMaxHp(pet)
  return { ...pet, hp: Math.max(0, Math.min(max, pet.hp - amount)) }
}

/** 随行实体。只是一份纯数据描述——接进 FieldNet / 快照属 tier 4，见 DEFERRED.md */
export interface PetCompanion {
  readonly id: string
  readonly ownerId: string
  readonly petId: PetId
  readonly x: number
  readonly y: number
  readonly stage: number
  readonly hp: number
}

/** 随行速度与贴身距离。demo 自创 */
const PET_FOLLOW_SPEED = 200
const PET_FOLLOW_EPS = 24

/** 由宠物实例建一份随行描述；坐标非有限时退回原点，不让 NaN 进上层 */
export function newPetCompanion(pet: PetInstance, x: number, y: number): PetCompanion {
  const valid = Boolean(pet && isPetId(pet.id))
  return {
    id: `pet-${valid ? pet.ownerId : 'none'}-${valid ? pet.id : 'none'}`,
    ownerId: valid ? pet.ownerId : '',
    petId: valid ? pet.id : UNKNOWN_PET.id,
    x: num(x, 0),
    y: num(y, 0),
    stage: petStageOf(pet),
    hp: num(pet?.hp, 0),
  }
}

/** 是否已经贴着主人。owner 缺失或坐标非法时算「未贴身」 */
export function petCompanionIdle(
  c: PetCompanion, owner: { x: number; y: number } | null | undefined,
): boolean {
  if (!c || !owner || !Number.isFinite(owner.x) || !Number.isFinite(owner.y)) return false
  const dx = c.x - owner.x
  const dy = c.y - owner.y
  // 欧氏距离不小于任一轴绝对差：一轴已经超出贴身半径就直接判否，省下开方。
  // 两轴都在阈值内时仍开方，斜向超出的情形不会被放宽。
  if (Math.abs(dx) > PET_FOLLOW_EPS || Math.abs(dy) > PET_FOLLOW_EPS) return false
  return Math.hypot(dx, dy) <= PET_FOLLOW_EPS
}

/**
 * 推进全部随行实体。dt 非正/非有限视为空步；主人不存在就原地不动。
 * 纯函数：不改传入的数组与元素，上层拿到新数组自己决定要不要发快照。
 */
export function stepPetCompanions(
  companions: readonly PetCompanion[],
  owners: Readonly<Record<string, { x: number; y: number }>> | null | undefined,
  dt: number,
): PetCompanion[] {
  if (!Array.isArray(companions)) return []
  const step = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 10) : 0
  return companions.map((c) => {
    const owner = owners && typeof owners === 'object' ? owners[c.ownerId] : undefined
    if (!c || step <= 0 || !owner
      || !Number.isFinite(owner.x) || !Number.isFinite(owner.y)
      || petCompanionIdle(c, owner)) return { ...c }
    const dx = owner.x - c.x
    const dy = owner.y - c.y
    const d = Math.hypot(dx, dy)
    const travel = Math.min(PET_FOLLOW_SPEED * step, d)
    const nx = c.x + (dx / d) * travel
    const ny = c.y + (dy / d) * travel
    // 进了贴身圈就直接贴到主人身上，避免每 tick 在圈边缘反复抖
    const arrived = Math.hypot(owner.x - nx, owner.y - ny) <= PET_FOLLOW_EPS
    return { ...c, x: arrived ? owner.x : nx, y: arrived ? owner.y : ny }
  })
}

/** 给客户端画宠物用的纯数据规格。**配色是 demo 自创**，形状沿用既有圆形/标签画法 */
export interface PetRenderSpec {
  readonly body: number
  readonly accent: number
  readonly radius: number
  readonly label: string
}

/** 五行配色：金/丹火偏暖，水/冰偏冷，青/土居中。demo 自创 */
export const PET_ELEMENT_COLOR: Readonly<Record<PetElement, Readonly<{ body: number; accent: number }>>> = {
  shui: Object.freeze({ body: 0x3f7fbf, accent: 0x9fd8ff }),
  mu: Object.freeze({ body: 0x5fa05c, accent: 0xbfe6a0 }),
  bing: Object.freeze({ body: 0x8fcfe0, accent: 0xf0fbff }),
  jin: Object.freeze({ body: 0xc9a24b, accent: 0xffe9a8 }),
  huo: Object.freeze({ body: 0xc85a3c, accent: 0xffb08a }),
  tu: Object.freeze({ body: 0x8c7350, accent: 0xd8c49a }),
}
Object.freeze(PET_ELEMENT_COLOR)

/** 外观规格纯函数：阶段夹在 [1,3]，未知 id 返回全零不可见规格 */
export function petRenderSpecOf(id: unknown, stage: number): PetRenderSpec {
  const s = petOf(id)
  if (!s) return Object.freeze({ body: 0, accent: 0, radius: 0, label: '' })
  const st = Math.max(1, Math.min(3, Math.floor(num(stage, 1))))
  const c = PET_ELEMENT_COLOR[s.element]
  return Object.freeze({
    body: c.body,
    accent: c.accent,
    radius: 10 + st * 2,
    label: `${s.name} ${st}阶`,
  })
}
