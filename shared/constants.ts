// 时间与步进
export const TICK_RATE = 20            // 服务器权威循环频率 Hz
export const TICK_DT = 1 / TICK_RATE   // 0.05s
export const SIM_DT = 1 / 60           // 模拟子步长，服务器每 tick 跑 3 步，客户端按此固定步进
export const SUBSTEPS_PER_TICK = 3
export const INPUT_SEND_MS = 50        // 客户端输入打包发送间隔
export const INTERP_DELAY_MS = 100     // 远端实体渲染延迟

// 物理
// 跳跃手感由这两个数唯一决定：
//   连续解最大跳跃高度 h = v²/(2g) = 800²/(2*1800) ≈ 177.8 px
//   连续解滞空时间     T = 2v/g   = 2*800/1800     ≈ 0.889 s
// 按 SIM_DT=1/60 的半隐式欧拉离散积分，实际峰值略低：≈ 171.2 px（第 26 子步）。
// 地图里最高的一级台阶需要爬升 125 px，离散峰值仍留 46 px 余量。
// 旧值 (-520 / 1600) 的跳跃高度只有 84.5 px，比最矮的台子还差 45 px，一个台子都上不去。
export const GRAVITY = 1800            // px/s^2，向下为正
export const JUMP_VELOCITY = -800      // px/s，向上为负
export const PLAYER_W = 32
export const PLAYER_H = 48
export const MOB_W = 36
export const MOB_H = 36
// 纯保险钳位：本图最高落差 235 px，自由落体只到 ~920 px/s，够不到这个上限。
// 之所以还留着，是防止实体被弹飞后无限加速；1400*SIM_DT≈23px，穿不过 80 px 厚的主地面，
// 而 20 px 厚的单向平台由 moveAndCollide 里的扫掠判定兜底，同样不会穿。
export const MAX_FALL_SPEED = 1400

// 房间与视口
export const ROOM_CAPACITY = 20
export const VIEW_W = 1280
export const VIEW_H = 720

// 玩法
export const MOB_COUNT = 8
export const MOB_RESPAWN_S = 10
export const DROP_TTL_S = 40           // 原作：掉宝 40 秒后消失
export const PICKUP_RANGE = 60
export const INVENTORY_SLOTS = 8
export const PLAYER_RESPAWN_S = 3
export const JINCHUANGYAO_HEAL = 100
export const LEVELUP_HP_GAIN = 20
export const LEVELUP_ATK_GAIN = 3
export const SLOW_FACTOR = 0.5
/** 被击退时的硬直时长；这段时间里 AI 不接管速度，否则击退会被立刻抹掉 */
export const KNOCKBACK_STUN_S = 0.25
/** 硬直期间水平速度的每子步衰减系数 */
export const KNOCKBACK_FRICTION = 0.88

// 校验与限流
export const NICKNAME_MAX = 12
export const CHAT_MAX_LEN = 100
export const CHAT_COOLDOWN_S = 2
// 客户端 60Hz 采样即 60 条/秒，留 50% 余量。
// Spec 第 10 节原写 40，那个数会把正常玩家判成超限，此处修正。
export const MAX_INPUTS_PER_SEC = 90

// 断线重连
export const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 16000]

/** 升到下一级需要的经验 */
export function expToNext(level: number): number {
  return 100 * level
}
