/**
 * 俯视角判定几何。实体都是圆，坐标是圆心，所以只需要两个函数。
 *
 * 横版时代的 meleeBoxOf / playerBox / mobBox / boxesOverlap / circleHitsBox
 * 一并作废：锁定制不需要命中盒（spec 第 4.7 节），
 * 而 self_aoe / ground_aoe / ally_area 三个原型本来就是圆。
 */

import type { AttackSpec } from './classes'

/** 两个圆是否相交。恰好外切算不相交——沿用横版时代 boxesOverlap 的贴边规则 */
export function circlesOverlap(
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
): boolean {
  const dx = ax - bx
  const dy = ay - by
  const r = ar + br
  return dx * dx + dy * dy < r * r
}

/**
 * a 能否打到 b：圆心距小于 range 加双方半径。
 * 语义就是「把 a 的圆放大 range 之后碰不碰到 b」，所以直接复用上面那个，
 * 不重复写一遍平方比较。
 *
 * 半径算进射程是刻意的：贴身重叠时一定打得到，
 * 这是横版时代「近战盒近边越过人物中心」那条设计在圆形世界里的等价物。
 */
export function inRange(
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
  range: number,
): boolean {
  return circlesOverlap(ax, ay, ar + range, bx, by, br)
}

/**
 * 前方线形判定：以 (ax, ay) 为起点、沿 facing 方向长 range、宽 width 的一条带子，
 * 半径 br 的圆 (bx, by) 有没有落在里面。唤灵「灵脉结络」用。
 *
 * 做法是把目标的相对位置投影到朝向轴上：沿轴分量要落在 [0, range] 内，
 * 垂直分量的绝对值不超过半宽加目标半径。**不做旋转矩阵**——
 * 两个点积就够了，也就没有浮点矩阵带来的两端不一致风险。
 */
/**
 * 这一招要不要先锁定目标；要的话能锁多远。不需要锁定的原型返回 null。
 *
 * 只有两个原型读 `p.targetId`：`targeted` 走 applyTargeted、
 * `projectile` 走 spawnProjectile，两者开头都是「没目标就直接 return」。
 * 其余原型要么打自己脚下（self_aoe / dispel）、要么打点出来的落点
 * （ground_aoe / line_aoe / *_field）、要么自己在范围内挑己方（ally_*），
 * 都不看 targetId。
 *
 * **这是「哪一招要锁定」的唯一出处**，sim 的闸门与客户端的自动锁定共用它。
 * 分散成两份的后果第 4f4be4f 轮已经领教过：sim 只写了 targeted，
 * 16 条 projectile 没锁目标时静默烧 CD。
 */
export function lockRangeOf(spec: AttackSpec): number | null {
  if (!spec) return null
  if (spec.kind === 'targeted') {
    return Number.isFinite(spec.range) && spec.range > 0 ? spec.range : null
  }
  // 弹丸的射程是 maxRange（飞多远自灭），radius 是弹丸自己的粗细，别拿错
  if (spec.kind === 'projectile') {
    return Number.isFinite(spec.maxRange) && spec.maxRange > 0 ? spec.maxRange : null
  }
  return null
}

/** nearestLockable 的候选。r 是候选自己的半径：怪给 MOB_R，切磋对手给 PLAYER_R */
export interface Lockable {
  id: string
  x: number
  y: number
  dead: boolean
  r: number
}

/**
 * 候选里离 (ax, ay) 最近、且在 range 内的那个的 id；没有就 null。
 * 自动锁定用它挑目标。
 *
 * 射程判定直接走 inRange，与结算端 applyTargeted 用的是同一把尺子 ——
 * 换一把尺子就会出现「客户端认为够得着、服务端静默丢弃」的鬼故事。
 *
 * 等距时取**先出现**的那个（严格小于才换），所以结果只取决于候选数组的顺序，
 * 不随调用方的 Map 迭代顺序抖动。
 */
export function nearestLockable(
  cands: readonly Lockable[],
  ax: number, ay: number, ar: number,
  range: number,
): string | null {
  // 观察者 / 射程非法时没有「最近」可言：NaN 会让 inRange 全部为 false 之外，
  // Infinity 会让所有候选都算在射程内，两种都不该悄悄挑出一个目标。
  if (!Array.isArray(cands)) return null
  if (!Number.isFinite(ax) || !Number.isFinite(ay)
    || !Number.isFinite(ar) || ar < 0
    || !Number.isFinite(range) || range < 0) return null
  let best: string | null = null
  // 比的是平方距离：sqrt 单调，所以「谁最近」的结论不变，却不必为每个候选
  // 都开一次方（自动锁定每帧都跑，场上怪一多这就是白扔的 CPU）。
  // 上面已把所有候选坐标与观察点守成有限，差值平方不会是 NaN。
  // 两个例外退回 Math.hypot 精确比：差值极小（平方下溢成 0，两个不同的距离
  // 会并列）或极大（平方溢出成 Infinity）。只为这类病态输入开方，常规路径
  // 一次不开方，且结果与旧的「一律 hypot」逐位一致。
  let bestScore = Infinity
  let bestExact = Infinity
  for (const c of cands) {
    if (!c || typeof c !== 'object') continue
    if (c.dead) continue
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y)
      || !Number.isFinite(c.r) || c.r < 0) continue
    if (typeof c.id !== 'string') continue
    if (!inRange(ax, ay, ar, c.x, c.y, c.r, range)) continue
    const dx = c.x - ax
    const dy = c.y - ay
    const d2 = dx * dx + dy * dy
    let score = d2
    let exact = 0
    if (!Number.isFinite(d2) || (d2 === 0 && (dx !== 0 || dy !== 0))) {
      score = Number.isFinite(d2) ? 0 : Infinity
      exact = Math.hypot(dx, dy)
    }
    if (score > bestScore || (score === bestScore && exact >= bestExact)) continue
    bestScore = score
    bestExact = exact
    best = c.id
  }
  return best
}

/** pickHealTarget 的候选。只取治疗会用到的字段，避免 helper 依赖 PlayerState */
export interface HealCandidate {
  id: string
  x: number
  y: number
  hp: number
  maxHp: number
  dead: boolean
}

/**
 * 己方单体治疗挑谁。按**当前生命最少**挑，不是按距离——原来的「最近」
 * 恒等于施法者自己（自己距离 0），满血奶妈按回春术只会给自己加一管空气，
 * 残血队友站在身边一点都吃不到。设计文档 2.1 节复现过这个缺陷。
 *
 * 平局先取距离近的、再取 id 小的：结果只取决于候选集合，不随 Map 迭代顺序抖动。
 * 射程外、死了的、血量坏读数的都不参与；一个都没有时返回 null（调用方不进账）。
 */
export function pickHealTarget(
  cands: readonly HealCandidate[], px: number, py: number, range: number,
): string | null {
  if (!Array.isArray(cands)) return null
  if (!Number.isFinite(px) || !Number.isFinite(py)
    || !Number.isFinite(range) || range < 0) return null
  let best: HealCandidate | null = null
  let bestHp = Infinity
  // 候选坐标已守成有限，比较距离用平方即可（sqrt 单调），常规路径一次不开方。
  // score/exact 双键处理平方下溢/溢出；贴着射程边界时平方比较可能差一 ULP，
  // 那种罕见输入才回退 Math.hypot，保证与旧的「一律 hypot」逐位一致。
  let bestScore = Infinity
  let bestExact = Infinity
  const r2 = range * range
  for (const c of cands) {
    if (!c || typeof c !== 'object' || c.dead) continue
    if (typeof c.id !== 'string' || !Number.isFinite(c.x) || !Number.isFinite(c.y)
      || !Number.isFinite(c.hp) || c.hp <= 0
      || !Number.isFinite(c.maxHp) || c.maxHp <= 0 || c.hp >= c.maxHp) continue
    const dx = c.x - px
    const dy = c.y - py
    const d2 = dx * dx + dy * dy
    let score = d2
    let exact = 0
    if (!Number.isFinite(d2) || (d2 === 0 && (dx !== 0 || dy !== 0))) {
      score = Number.isFinite(d2) ? 0 : Infinity
      exact = Math.hypot(dx, dy)
    }
    if (!Number.isFinite(d2) || Math.abs(d2 - r2) <= r2 * 1e-12 + 1e-12) {
      const d = Math.hypot(dx, dy)
      if (!Number.isFinite(d) || d > range) continue
      exact = d
    } else if (d2 > r2) continue
    if (c.hp < bestHp
      || (c.hp === bestHp && (score < bestScore
        || (score === bestScore && (exact < bestExact
          || (exact === bestExact && (best === null || c.id < best.id))))))) {
      best = c
      bestHp = c.hp
      bestScore = score
      bestExact = exact
    }
  }
  return best ? best.id : null
}

export function inLine(
  ax: number, ay: number, facing: number,
  range: number, width: number,
  bx: number, by: number, br: number,
): boolean {
  // 非有限射程 / 半径会让比较恒为假：Infinity 射程命中任意远的目标，
  // Infinity 目标半径让 perp 判定恒成立。负长度也没有几何意义。
  if (![ax, ay, facing, range, width, bx, by, br].every(Number.isFinite)
    || range < 0 || width < 0 || br < 0) return false
  const dx = bx - ax
  const dy = by - ay
  const ux = Math.cos(facing)
  const uy = Math.sin(facing)
  const along = dx * ux + dy * uy
  // 起点处也算命中（贴身放技能不该漏），所以下界放宽一个目标半径
  if (along < -br || along > range + br) return false
  const perp = Math.abs(-dx * uy + dy * ux)
  return perp <= width / 2 + br
}
