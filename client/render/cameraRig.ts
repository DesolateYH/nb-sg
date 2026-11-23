/**
 * 摄像机跟随的**纯数据**数学层。
 *
 * 为什么单独成文件：测试环境是 node，Phaser 的 Camera 进不来；而「跟随是否
 * 平滑」「死锁目标时构图对不对」这些是要断言的行为。把数学抽成不依赖 Phaser
 * 的纯函数，node 里就能回归，画法本身交给代码审查与 scripts/shot.mjs。
 *
 * ⚠ demo 自创：原作是横版固定视角，没有俯视角镜头跟随；本文件所有参数都是
 * 为这个联机 demo 调的，不是官方数值。
 */

/** 跟随阻尼系数（demo 自创）：越大跟得越紧，9 约合 110ms 走完 63% */
export const CAM_FOLLOW_LAMBDA = 9

/**
 * 指数阻尼：current 朝 target 逼近，dt 秒后走完 1-exp(-lambda*dt) 的比例。
 *
 * 与"每帧减固定量"不同，指数阻尼的收敛轨迹**与帧率无关**——60fps 跑 60 帧
 * 和 30fps 跑 30 帧落在同一个位置。这是跟随平滑的核心：掉帧时镜头不会慢半拍。
 */
/** 阻尼比例。null 表示「本帧不跟随」；一次算出可给同 lambda 的多个轴复用 */
function dampFactor(lambda: number, dt: number): number | null {
  const l = Number.isFinite(lambda) ? Math.max(0, lambda) : 0
  const d = Number.isFinite(dt) ? Math.max(0, dt) : 0
  if (l === 0 || d === 0) return null
  return 1 - Math.exp(-l * d)
}

/** 用已算好的比例推进一步，语义与 dampStep 完全相同 */
function dampWithFactor(current: number, target: number, factor: number | null): number {
  // 非有限一律退化：坏坐标不能污染镜头状态（否则一帧 NaN 之后镜头永久坏掉）。
  const c = Number.isFinite(current) ? current : 0
  const t = Number.isFinite(target) ? target : c
  return factor === null ? c : c + (t - c) * factor
}

export function dampStep(
  current: number, target: number, lambda: number, dt: number,
): number {
  return dampWithFactor(current, target, dampFactor(lambda, dt))
}

/** 摄像机可视边界（投影空间，纵向已压过 Y_SCALE），与 rimCameraBounds 同口径 */
export interface CameraBounds { x: number; y: number; w: number; h: number }
/** 视口尺寸（投影空间像素）与缩放 */
export interface CameraView { width: number; height: number; zoom: number }

/**
 * 把镜头中心钳进边界，保证视口不露出谷壁之外。
 *
 * 为什么要自己算一遍：Phaser 的 bounded camera 会**把 scroll 钳住**，但不会
 * 回头改我们的逻辑中心 camX/camY。不在这里同步的话，走到边角时 scroll 顶死、
 * 逻辑中心却还在往界外跑，阻尼就会一直朝一个到不了的目标追（表现为贴边时
 * 镜头"黏住"再松开）。两边用同一套投影空间口径才不会互相打架。
 *
 * 视口比边界还大（超大窗口 / 极端 zoom）时没法"不露边"，只能停在边界中心。
 */
export function clampCameraCenter(
  cx: number, cy: number, bounds: CameraBounds, view: CameraView,
): { x: number; y: number } {
  const x0 = Number.isFinite(bounds.x) ? bounds.x : 0
  const y0 = Number.isFinite(bounds.y) ? bounds.y : 0
  const w = Number.isFinite(bounds.w) ? Math.max(0, bounds.w) : 0
  const h = Number.isFinite(bounds.h) ? Math.max(0, bounds.h) : 0
  const zoom = Number.isFinite(view.zoom) && view.zoom > 0 ? view.zoom : 1
  const vw = Number.isFinite(view.width) ? Math.max(0, view.width) : 0
  const vh = Number.isFinite(view.height) ? Math.max(0, view.height) : 0
  return {
    x: clampAxis(cx, x0, w, vw / (2 * zoom)),
    y: clampAxis(cy, y0, h, vh / (2 * zoom)),
  }
}

function clampAxis(v: number, lo: number, size: number, half: number): number {
  const c = Number.isFinite(v) ? v : lo + size / 2
  let out: number
  if (size <= half * 2) {
    // 视口比边界大：停在中心。注意 lo+size/2 在极端有限值下会溢出成 Infinity
    out = lo + size / 2
  } else {
    out = Math.min(lo + size - half, Math.max(lo + half, c))
  }
  // 边界本身是 1e308 量级、zoom 极小（half→Infinity）时，上面的加法都可能
  // 溢出。镜头中心一旦是 Infinity，阻尼与 centerOn 会永久坏掉，兜回边界左上
  return Number.isFinite(out) ? out : (Number.isFinite(lo) ? lo : 0)
}

/** 死区半宽/半高（投影空间像素，demo 自创）：角色在中心这块矩形里移动时镜头不动 */
export const CAM_DEADZONE_X = 90
export const CAM_DEADZONE_Y = 70

/**
 * 死区目标点：角色在镜头中心的矩形死区内时**镜头完全不动**，只有冲出死区
 * 才把跟随目标拉到"角色在死区边缘"的位置。
 *
 * 这是动作游戏相机的标准做法：没有死区的话，角色每一步的微小位移（网络纠偏、
 * 攻击后摇的挪步）都会让镜头跟着抖，看起来像画面在呼吸。
 */
export function deadzoneTarget(
  px: number, py: number, camX: number, camY: number, halfW: number, halfH: number,
): { x: number; y: number } {
  const cx = Number.isFinite(camX) ? camX : 0
  const cy = Number.isFinite(camY) ? camY : 0
  const fx = Number.isFinite(px) ? px : cx
  const fy = Number.isFinite(py) ? py : cy
  const wx = Number.isFinite(halfW) ? Math.max(0, halfW) : 0
  const hy = Number.isFinite(halfH) ? Math.max(0, halfH) : 0
  return {
    x: followAxis(fx, cx, wx),
    y: followAxis(fy, cy, hy),
  }
}

function followAxis(p: number, c: number, half: number): number {
  const d = p - c
  if (Math.abs(d) <= half) return c
  return p - Math.sign(d) * half
}

/** 前瞻上限（投影空间像素）/ 达到上限的参考速度（投影 px/s）/ 前瞻平滑系数 — 均 demo 自创 */
export const CAM_LOOKAHEAD_MAX = 130
export const CAM_LOOKAHEAD_REF_SPEED = 260
export const CAM_LOOKAHEAD_LAMBDA = 6

/**
 * 由**投影空间**速度算前瞻偏移：朝移动方向把镜头往前推，让玩家看到前方更多
 * 战场。模长封顶，速度再快也不会把角色挤到屏幕边上；分量按速度比例缩放，
 * 所以转向是平滑的而不是瞬间跳到另一侧。
 */
export function lookAheadOffset(
  vx: number, vy: number, maxPx: number, refSpeed: number,
): { x: number; y: number } {
  if (!Number.isFinite(vx) || !Number.isFinite(vy)) return { x: 0, y: 0 }
  const m = Number.isFinite(maxPx) && maxPx > 0 ? maxPx : 0
  const ref = Number.isFinite(refSpeed) && refSpeed > 0 ? refSpeed : 0
  if (m === 0 || ref === 0) return { x: 0, y: 0 }
  const speed = Math.hypot(vx, vy)
  if (!Number.isFinite(speed) || speed === 0) return { x: 0, y: 0 }
  const mag = m * Math.min(1, speed / ref)
  return { x: (vx / speed) * mag, y: (vy / speed) * mag }
}

/**
 * 由两帧原始位置与**真实**帧间隔（毫秒）算速度，供前瞻用。
 *
 * ⚠ 必须用真实 delta，不能先把 dt 夹到 50ms 再除：位移是整帧累计的，
 * 除以夹过的 dt 会让低于 20fps 时的测速成倍虚高，前瞻直接顶到上限，
 * 镜头反而冲到角色前面。阻尼用的 dt 才是夹过的那个，两者职责不同。
 */
export function frameVelocity(curr: number, prev: number, deltaMs: number): number {
  const c = Number.isFinite(curr) ? curr : prev
  const p = Number.isFinite(prev) ? prev : c
  const d = Number.isFinite(deltaMs) && deltaMs > 0 ? deltaMs : 0
  if (d === 0) return 0
  const v = (c - p) / (d / 1000)
  return Number.isFinite(v) ? v : 0
}

/** 重击分界线（伤害绝对值，沿用原有 25 的语义）— demo 自创 */
export const SHAKE_HEAVY_THRESHOLD = 25

/**
 * 受击震屏参数：保留原来的 25 伤害分界与"轻击 90ms/0.003、刚进重击
 * 150ms/0.006"口径，重击再往上按伤害平滑加强，到 100 封顶 200ms/0.009。
 *
 * 原来是两档硬切：24 点和 10000 点的重击晃得一模一样，而 25 点却突然翻倍。
 * 平滑后重击的"分量感"跟伤害对得上，封顶又保证混战里不会晃到晕。
 */
export function shakeForHit(
  amount: number, heavyAt = SHAKE_HEAVY_THRESHOLD,
): { durationMs: number; intensity: number } {
  const a = Number.isFinite(amount) ? amount : 0
  const t = Number.isFinite(heavyAt) ? heavyAt : SHAKE_HEAVY_THRESHOLD
  if (a < t) return { durationMs: 90, intensity: 0.003 }
  // 用 (6+3*over)/1000 而非 0.006+0.003*over：后者浮点相加会得到 0.009000…001
  const over = Math.min(1, (a - t) / 75)
  return { durationMs: 150 + 50 * over, intensity: (6 + 3 * over) / 1000 }
}

/** 镜头 rig 的跨帧状态（纯数据，GameScene 只是它的搬运工） */
export interface RigState {
  camX: number; camY: number
  lookX: number; lookY: number
  lastVelX: number; lastVelY: number
  ready: boolean
}

/** 一条完整的跟随配置，都由常量与场景边界拼出来 */
export interface RigConfig {
  followLambda: number
  deadzoneX: number; deadzoneY: number
  lookMax: number; lookRef: number; lookLambda: number
  bounds: CameraBounds
  view: CameraView
}

/**
 * 把「首帧吸附 → 测速 → 前瞻 → 死区 → 阻尼 → 钳制」合成一步。
 *
 * GameScene 只负责把字段搬进搬出、把结果交给 centerOn；整条管线的行为因此
 * 可以在 node 里一次性回归，不必为了验证一段组合逻辑去 mock Phaser。
 * rawX/rawY 用来测速（不含纠偏回弹），visX/visY 是实际显示位置。
 * frameOffset 是锁敌构图偏移，必须**单独传**：混进 visX 会被死区当成"没出界"
 * 而整个丢弃，目标就会一直卡在屏幕边上。它在死区之后叠加，不参与死区判定。
 */
export function cameraStep(
  state: RigState, rawX: number, rawY: number,
  visX: number, visY: number, deltaMs: number, cfg: RigConfig,
  frameOffset: { x: number; y: number } = { x: 0, y: 0 },
): RigState {
  const rawDt = Number.isFinite(deltaMs) && deltaMs > 0 ? deltaMs / 1000 : 0
  const dt = Math.min(0.05, rawDt)
  const velX = Number.isFinite(rawX) ? rawX : 0
  const velY = Number.isFinite(rawY) ? rawY : 0
  if (!state.ready) {
    const c = clampCameraCenter(visX, visY, cfg.bounds, cfg.view)
    return {
      camX: c.x, camY: c.y, lookX: 0, lookY: 0,
      lastVelX: velX, lastVelY: velY, ready: true,
    }
  }
  const vx = frameVelocity(rawX, state.lastVelX, deltaMs)
  const vy = frameVelocity(rawY, state.lastVelY, deltaMs)
  const look = lookAheadOffset(vx, vy, cfg.lookMax, cfg.lookRef)
  // look 两轴共享 lookLambda、follow 两轴共享 followLambda：
  // 每帧只算两次 exp，而不是四次（原来每个 dampStep 各算一次）。
  const lookF = dampFactor(cfg.lookLambda, dt)
  const followF = dampFactor(cfg.followLambda, dt)
  const lookX = dampWithFactor(state.lookX, look.x, lookF)
  const lookY = dampWithFactor(state.lookY, look.y, lookF)
  const target = deadzoneTarget(
    visX + lookX, visY + lookY, state.camX, state.camY, cfg.deadzoneX, cfg.deadzoneY,
  )
  // 构图偏移在死区之后叠加：角色没动而目标快出画时，镜头仍要为它让位
  const fx = Number.isFinite(frameOffset.x) ? frameOffset.x : 0
  const fy = Number.isFinite(frameOffset.y) ? frameOffset.y : 0
  const c = clampCameraCenter(
    dampWithFactor(state.camX, target.x + fx, followF),
    dampWithFactor(state.camY, target.y + fy, followF),
    cfg.bounds, cfg.view,
  )
  return { camX: c.x, camY: c.y, lookX, lookY, lastVelX: velX, lastVelY: velY, ready: true }
}

/** 锁敌构图：目标离得远时留给它的边缘留白 / 镜头最多偏向目标多少（demo 自创） */
export const CAM_LOCK_MARGIN = 80
export const CAM_LOCK_MAX_SHIFT = 140

/**
 * 锁敌时的构图偏移：目标（相对角色）快出视口时，把镜头往目标方向挪一点，
 * 让两者都留在画面里；目标够近时返回 0，不改变原有构图。偏移封顶，避免
 * 锁到远处的怪时把角色自己挤出屏幕。
 */
export function lockFramingOffset(
  dx: number, dy: number, halfW: number, halfH: number, margin = CAM_LOCK_MARGIN,
): { x: number; y: number } {
  // 与 lookAheadOffset 同一口径：任一分量非有限就整笔放弃，别半套构图
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return { x: 0, y: 0 }
  const m = Number.isFinite(margin) && margin >= 0 ? margin : CAM_LOCK_MARGIN
  return {
    x: framingAxis(dx, halfW, m),
    y: framingAxis(dy, halfH, m),
  }
}

function framingAxis(d: number, half: number, margin: number): number {
  if (!Number.isFinite(half) || half <= 0) return 0
  const room = half - margin
  // room<=0 表示留白把舒适区吃光了，仍有目标就按"各承担一半"尽力兼顾
  const over = room <= 0 ? Math.abs(d) : Math.abs(d) - room
  if (over <= 0) return 0
  return Math.sign(d) * Math.min(CAM_LOCK_MAX_SHIFT, over / 2)
}

/** 连击震屏的冷却窗口（demo 自创）：窗口内的新震屏按间隔比例衰减 */
export const CAM_SHAKE_COOLDOWN = 260

/**
 * 连续受击时的震屏衰减：距上一次震屏越近，新的一下越轻（最低 30%），
 * 到冷却窗口才恢复满强度。否则连击每一下都把 Phaser 的 shake 从满强度重启，
 * 几秒就能晃到晕。时钟倒退按"紧接着"处理，绝不放大。
 */
export function shakeOverlap(
  now: number, lastShakeAt: number, intensity: number,
  cooldownMs = CAM_SHAKE_COOLDOWN,
): number {
  if (!Number.isFinite(now) || !Number.isFinite(lastShakeAt)
    || !Number.isFinite(intensity) || intensity <= 0
    || !Number.isFinite(cooldownMs) || cooldownMs <= 0) return 0
  const since = now - lastShakeAt
  if (!Number.isFinite(since) || since >= cooldownMs) return intensity
  const f = since <= 0 ? 0 : since / cooldownMs
  return intensity * (0.3 + 0.7 * f)
}
