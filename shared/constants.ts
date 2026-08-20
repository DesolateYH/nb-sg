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

// 俯视角网格
export const CELL = 32                 // 寻路格边长，正好一个玩家直径
export const MAP_W = 2400
export const MAP_H = 2400
export const GRID_W = MAP_W / CELL     // 75
export const GRID_H = MAP_H / CELL     // 75
export const CENTER_X = MAP_W / 2      // 中心村
export const CENTER_Y = MAP_H / 2
/** 分环半径。内环竹林、中环溪谷、外环古迹，越外的怪越强 */
export const RING_INNER = 550
export const RING_MID = 1050

// 圆形实体
// x/y 是圆心（横版时代是 AABB 左上角）。PLAYER_W/H 与 MOB_W/H 降级为渲染尺寸。
export const PLAYER_R = 16
export const MOB_R = 18
/** 走到离 waypoint 这么近就算到了，直接吸附过去，避免在点上来回抖 */
export const WAYPOINT_EPS = 4

// 怪物巡逻：绕出生点走定半径圆，角速度写死，无随机
export const PATROL_RADIUS = 120
/** 切向速度 = 0.4 × 120 = 48 px/s，低于最慢的竹叶青 60，所以怪跟得上自己的巡逻点 */
export const PATROL_OMEGA = 0.4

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
/**
 * 命令闸。输入流仍是每子步一条（seq 与子步 1:1 是和解能收敛的前提，
 * 见 plan 的「对 spec 的三处修正」第 1 条），MAX_INPUTS_PER_SEC 管的是那个流；
 * 这一条只对 cmd !== null 的子步计数。超限时把 cmd 抹成 null 而不是丢掉子步——
 * 丢子步会破坏 1:1 契约，被刷接口时角色位置会两端不一致。
 */
export const MAX_CMDS_PER_SEC = 20

// 断线重连
export const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 16000]

/** 升到下一级需要的经验 */
export function expToNext(level: number): number {
  return 100 * level
}
