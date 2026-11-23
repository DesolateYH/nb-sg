// 时间与步进
export const TICK_RATE = 20            // 服务器权威循环频率 Hz
export const TICK_DT = 1 / TICK_RATE   // 0.05s
export const SIM_DT = 1 / 60           // 模拟子步长，服务器每 tick 跑 3 步，客户端按此固定步进
export const SUBSTEPS_PER_TICK = 3
export const INPUT_SEND_MS = 50        // 客户端输入打包发送间隔
export const INTERP_DELAY_MS = 100     // 远端实体渲染延迟
/**
 * 一帧最多补几个子步。20 × SIM_DT = 333ms。
 *
 * 原来写死 8（133ms）：帧时间一超过 133ms 就把剩下的 `acc` 直接扔掉，
 * 于是本地预测少走了几步、位置落后于服务端，Reconciler 每个快照都要纠偏一次
 * ——卡的时候自己会被往前拽，那正是「自己瞬移」。
 *
 * **不能随便调大。** 追赶步数上限同时是「单帧最多产生的输入条数」，
 * 而长帧必然超过 INPUT_SEND_MS、每帧都会 flush 一次 outbox，所以它也是
 * 单条 input 消息里最多的条数。MAX_INPUTS_PER_MSG 是 60，超了
 * parseClientMsg 返回 null，服务端会**直接断连**。20 留了三倍余量。
 */
export const MAX_CATCHUP_STEPS = 20
/**
 * `acc` 攒到这么多就整段丢弃，不再追赶。
 *
 * 1 秒的量级只可能是标签页被切走过（rAF 停了）。真追的话人会瞬间冲出去一秒的
 * 距离，而服务端那边压根没收到这些输入 —— 追不追都会纠偏，丢掉更干净。
 */
export const CATCHUP_GIVEUP_S = 1

// 渲染尺寸（碰撞用 PLAYER_R / MOB_R，见下方「圆形实体」）
export const PLAYER_W = 32
export const PLAYER_H = 48
export const MOB_W = 36
export const MOB_H = 36

/**
 * 一圈昼夜多长（秒）。**天色不进协议**：快照里有 tick，两端从同一个 tick
 * 算同一个时刻（见 client/render/sky.ts）。
 *
 * 8 分钟是拍的：短到一局里能看见天黑天亮（一次「打一趟怪回来交差」大约
 * 三五分钟），长到不会每隔半分钟就变一次天。
 */
export const DAY_LENGTH_S = 480

// 房间与视口
export const ROOM_CAPACITY = 20
export const VIEW_W = 1280
export const VIEW_H = 720
/**
 * 视野裁剪半径（世界 px）。**离得比这远的怪 / 掉落 / 弹丸 / 阵法不进快照**，
 * 见 shared/aoi.ts。
 *
 * 1500 的来处：视口 1280×720，纵向被 Y_SCALE = 0.6 压过，所以屏幕上那 720
 * 对应世界里的 1200 —— 可见区域是 1280×1200，半对角 ≈ 877。乘上一档余量给
 * 大屏（浏览器窗口比 1280×720 大时 Phaser 会把可视区一起放大）与插值延迟里
 * 走出去的那几十 px，取 1500。
 *
 * **玩家不受这条约束**（cullWorld 只裁四类实体）：队友栏与战绩榜都建立在
 * 「同一个房间的人全在快照里」这条上，而人数本来就有 ROOM_CAPACITY 顶着。
 */
export const AOI_RADIUS = 1500

// 俯视角网格
export const CELL = 32                 // 寻路格边长，正好一个玩家直径
/**
 * 图边长。**4800 → 9600**（面积四倍）。
 *
 * 为什么能放大：三样原本会被图大小顶住的东西都先垫平了 ——
 *   1. 快照按 AOI_RADIUS 裁（shared/aoi.ts），上行不随图变大而涨
 *   2. 静态地面分块烤（client/render/tiles.ts），不再撞 WebGL 的贴图上限
 *   3. 布局是生成器算出来的（scripts/genmap.mjs），坐标全部相对中心与环半径，
 *      改这一个数重跑就能得到一整套新的、仍然满足三条硬约束的坐标
 *
 * 代价是横穿全图要 44 秒（剑侍 220 px/s）。这是知情的：三环递增本来就要求
 * 「往外走」是一段路程，而回城符与驿站是给这段路程配的解法。
 */
export const MAP_W = 9600
export const MAP_H = 9600
export const GRID_W = MAP_W / CELL     // 150
export const GRID_H = MAP_H / CELL     // 150
export const CENTER_X = MAP_W / 2      // 中心村
export const CENTER_Y = MAP_H / 2
/**
 * 分带的**标称**半径。由内到外：竹林 / 溪谷 / 古迹 / 乱石岗，越外的怪越强。
 * 实际边界是不规则的，见 map.ts 的 ringRadiusAt —— 这里的数只是振幅的基准。
 *
 * **从三带扩到四带**时这三个数是一起挑的，约束只有一条：
 * 最外那条边界的**最大**半径要压在半图宽 4800 之内，否则最外那一带会在
 * 正东正西这种轴向上被图边挤没，一块石头都摆不下。
 *
 *   RING_OUTER 3900 × 振幅上限 1.16 = 4524 < 4800  ✓
 *
 * 为了给第四带腾地方，ringRadiusAt 的振幅从 ±26% 收到 ±16%（见 map.ts）。
 * 代价是地带边界比原来规整一点；收益是最外那一带在轴向上仍有 138 px、
 * 在对角线上有 1100 px —— 是一整圈走得进去的地方，而不是一条缝。
 */
export const RING_INNER = 1500
export const RING_MID = 2700
export const RING_OUTER = 3900

// 圆形实体
// x/y 是圆心（横版时代是 AABB 左上角）。PLAYER_W/H 与 MOB_W/H 降级为渲染尺寸。
export const PLAYER_R = 16
export const MOB_R = 18
/** 走到离 waypoint 这么近就算到了，直接吸附过去，避免在点上来回抖 */
export const WAYPOINT_EPS = 4
/**
 * 服务端开火判定的额外容差（px）。**只服务端用，客户端填 0。**
 *
 * 客户端喂给射程判定的是插值出来的怪位置（落后 INTERP_DELAY_MS），服务端喂的是
 * 实时位置 —— 同一份判定代码（shared/sim.ts 的开火闸）、两个时刻的输入，
 * 怪在动时会算出不同结论：客户端挥手、出声、扣本地 CD，服务端却不吐 attack
 * 动作，于是没有伤害也没有 cast 事件。玩家看到的就是「攻击怪，怪不掉血」。
 *
 * 让服务端宽这一档，「客户端认为够得着」就蕴含「服务端一定也够得着」。
 *
 * 24 的来处：最快的怪是红貂 110 px/s（shared/mobs.ts）；链路差时插值的有效
 * 延迟会超过标称的 100ms（renderTime 追过最新帧时 sample 退化成「用最新帧」），
 * 按 200ms 算 110 × 0.2 = 22px，取 24。
 *
 * **玩家看到的射程不变**：客户端仍然只在标称射程处才挥手，这一档只负责让
 * 服务端别否掉客户端已经承诺过的那一下，所以也不构成外挂面 ——
 * 想多打 24px 得先让客户端愿意挥手。
 */
export const RANGE_SLACK = 24

// 怪物巡逻：绕出生点走定半径圆，角速度写死，无随机
export const PATROL_RADIUS = 120
/** 切向速度 = 0.4 × 120 = 48 px/s，低于最慢的竹叶青 60，所以怪跟得上自己的巡逻点 */
export const PATROL_OMEGA = 0.4

// 玩法
// 33 只普通 + 6 只守关精英。MOB_SPAWNS 的长度必须等于它，由 map.test 断言。
// 图放大四倍之后原来那 8 + 2 在图上稀得走十几秒看不见一只
export const MOB_COUNT = 39
export const MOB_RESPAWN_S = 10
export const DROP_TTL_S = 40           // 原作：掉宝 40 秒后消失
export const PICKUP_RANGE = 60
/**
 * 掉落物绕死亡点撒开的半径。一只怪最多掉 6 件，原来全塞在同一个坐标上，
 * 地上只看得见一个方块。20px 下 6 件之间的弧距约 21px，比 14px 的方块宽，
 * 又远小于 PICKUP_RANGE —— 站在死亡点不动就能把整堆捡完。
 */
export const DROP_SCATTER_R = 20
export const INVENTORY_SLOTS = 8
/**
 * 技能栏格子上限。当前最长的职业有 7 招（剑侍 / 豪杰 / 阴阳士），留一格余量。
 * **协议层用它做 cast.slot 的边界检查** —— slot 是不受信任的输入。
 */
// 游侠补入御箭阵、炙火长箭、风驰箭走、箭无虚发、星火长羽、万箭穿心后达到 14 招。
// 协议形状不变，只是合法的 cast.slot 范围从 0..7 变成 0..13。
export const MAX_SKILL_SLOTS = 14
export const PLAYER_RESPAWN_S = 3

/**
 * 脱战多久开始回血（秒），以及每秒回上限的百分之多少。
 *
 * 在这之前，唯一的回血手段是金创药——买的或者掉的。没药又没钱的时候，
 * **回血最快的办法是去死一次**（复活满血），这显然不是想要的循环。
 *
 * 6 秒的位置：怪的攻击间隔最快 1.1 秒，正在被追的人不可能攒够 6 秒；
 * 而甩掉一只怪、走两步喘口气正好够。
 * 每秒 4%：从零回满 25 秒，比跑回中心村快一点，比继续打怪慢得多。
 */
export const OUT_OF_COMBAT_S = 6
export const REGEN_PER_S = 0.04
/**
 * 回血**按整秒结算一次**，不是每 tick 结算。
 *
 * 每 tick 结算的话，一个 120 血的剑侍每 tick 回 0.24 点：要么被取整抹成 0
 * （血条永远不动），要么攒够 1 点就落账 —— 而那意味着四秒里冒出十九个
 * 「+1」飘字，20Hz 的绿字是一片雾。整秒一跳、一次 +5，和状态目录里
 * 「每 N 秒 +M」的再生是同一种读法。
 */
export const REGEN_INTERVAL_S = 1
export const JINCHUANGYAO_HEAL = 100
// 升级的属性提升不在这里了：改成 shared/attrs.ts 的 ATTRS_GROWTH 成长模板
// （主属性 +3、体质 +4，体质 ×5 正好是原来那个 LEVELUP_HP_GAIN = 20）
// SLOW_FACTOR 删掉了：减速幅度改由状态实例的 mag 带（shared/status.ts）。
// 它原来把幅度写死成布尔（`p.slow > 0 ? SLOW_FACTOR : 1`），
// 官方的缚足 −50、千符炼心 −75 两个档位表达不出来。
/**
 * 被击退时的硬直时长；这段时间里 AI 不接管速度，否则击退会被立刻抹掉。
 * 喂的是 MobState.hitstop，**不是状态** —— 理由见 types.ts 上 hitstop 的说明。
 */
export const KNOCKBACK_STUN_S = 0.25
/** 硬直期间水平速度的每子步衰减系数 */
export const KNOCKBACK_FRICTION = 0.88
/**
 * 怪出手后 anim 保持 attack 的时长（秒）。**demo 自创的表现参数**：
 * 快照频率低于模拟，若只在出招那一个子步写 attack，客户端永远收不到。
 * 只改 anim 这一帧的读法，不改 attackCd、命中判定和伤害。
 */
export const MOB_ATTACK_ANIM_S = 0.32

// 校验与限流
export const NICKNAME_MAX = 12
export const CHAT_MAX_LEN = 100
export const CHAT_COOLDOWN_S = 2
// 客户端 60Hz 采样即 60 条/秒，留 50% 余量。
// Spec 第 10 节原写 40，那个数会把正常玩家判成超限，此处修正。
export const MAX_INPUTS_PER_SEC = 90
/**
 * 输入子步序号的协议上界。客户端 seq 每子步 +1、从 0 起，60Hz 下跑到 1e9
 * 要 192 天。上界存在的理由不是「抓大数」，而是**一条 seq 接近上界的毒包
 * 会把服务端 lastSeqAccepted 顶到顶格**，之后每个正常 seq 都 <= 它、全被
 * 当成旧包丢掉 —— 单次坏输入就把这条连接砖死。超界的帧当场按非法消息
 * 断连，客户端重连后从 0 重新计数，比静默砖死好。
 */
export const MAX_INPUT_SEQ = 1_000_000_000
/**
 * 命令闸。输入流仍是每子步一条（seq 与子步 1:1 是和解能收敛的前提，
 * 见 plan 的「对 spec 的三处修正」第 1 条），MAX_INPUTS_PER_SEC 管的是那个流；
 * 这一条只对 cmd !== null 的子步计数。超限时把 cmd 抹成 null 而不是丢掉子步——
 * 丢子步会破坏 1:1 契约，被刷接口时角色位置会两端不一致。
 */
export const MAX_CMDS_PER_SEC = 20
/**
 * 非输入类动作消息（买卖、拾取、采集、社交等）的通用频率闸。
 * input 有自己的子步/命令配额、chat 有自己的冷却，其余消息原来一条都不限：
 * 一条 `gather`/`shopSell` 就能换一条全房广播 notice，刷起来是现成的放大器。
 * 30 的爆发够玩家连点八格背包卖货或连续操作，20/秒把持续刷屏压到正常手速。
 */
export const MAX_ACTION_BURST = 30
export const MAX_ACTIONS_PER_SEC = 20

// 断线重连
export const RECONNECT_DELAYS_MS = [1000, 2000, 4000, 8000, 16000]

// ---------- 连接期限与网络容量 ----------
// 方案第 7 节那一行写明「期限依据延迟、抖动、后台恢复与检测目标；容量依据
// 合法消息、发送速率与排队时间」，并且**不许填未经验证的毫秒数或字节数**。
// 下面每个数的依据都由 scripts/measure-connection.mjs 量出来，实测值抄在注释里。

/**
 * 单条客户端消息的字节上限，超了回 `BAD_MESSAGE` 再断。
 *
 * 16 KiB 的来处：按 parseClientMsg 自己的上界构造出的**最大合法消息**实测
 * 10,944 字节 —— 60 条子步（MAX_INPUTS_PER_MSG）各挂一个字段最全的 cast
 * （slot + x + y + 64 字符 targetId）、seq 取到 Number.MAX_SAFE_INTEGER。
 * 真实客户端发得出的那一版只有 1,762 字节（命令只挂第一条）。其余消息全是
 * 小消息：join 161、chat 100 个汉字 322、pickup 90。16 KiB 是 10,944 的 1.5 倍。
 *
 * **不能按 1,762 那个数去卡。** 协议层接受的一切都必须发得进来，否则某天
 * 客户端在长帧后补满 60 个子步、每步都带命令，正常玩家会被判成消息非法。
 */
export const MAX_CLIENT_MSG_BYTES = 16 * 1024

/**
 * 帧层硬顶，交给 `WebSocketServer` 的 `maxPayload`。
 *
 * 为什么还要第二个数：`maxPayload` 一超，ws 自己就 `close(1009)` 并把
 * readyState 切成 CLOSING（见 ws/lib/websocket.js 的 receiverOnError），
 * 我们的 error 监听器再想发一条 `BAD_MESSAGE` 已经发不出去了 —— 客户端只
 * 看得到一个关闭码。所以留出 16 KiB~32 KiB 这一段给应用层回一句可读的话。
 *
 * 超过 32 KiB 的那一段由 ws 直接掐：ws 的默认 maxPayload 是 100MB，
 * 一条 100MB 的帧会先在内存里拼完整再被丢掉，20 条并发就是 2GB，
 * 而线上那台机器只剩 800MB。permessage-deflate 是双向的，maxPayload 在
 * **解压过程中**就按累计长度检查，所以一条压缩率极高的小帧也解不出一个大字符串。
 */
export const WS_MAX_PAYLOAD_BYTES = 32 * 1024

/**
 * 心跳间隔与失活期限（服务端 ping、客户端回 pong）。
 *
 * 10 秒一 ping、30 秒（= 连丢三次）判失活。两头的代价都很具体：
 * - **太短会把正常玩家判死。** 页面被切到后台时 JS 定时器会被节流（Chrome 对
 *   隐藏页面是分钟级），所以这条探活故意不依赖页面脚本 —— ping/pong 由浏览器
 *   自己的 WebSocket 实现回，不经过游戏代码。但整个进程被系统挂起（手机切后台）
 *   时连它也停，那种情况这里量不出来，只能把期限取得宽。另一头，pong 要排在
 *   已经堆着的快照后面：按下面 SEND_BUFFER_MAX_BYTES 那个上限、线上 78 KB/s
 *   的上行算，最多压后 0.9 秒；本机回环这一跳实测中位 0.92ms、最大 6.85ms。
 * - **太长会把人锁在自己的角色外面。** 半开连接没被清掉之前，它还占着那个
 *   token，玩家重连过来收到的是 `ALREADY_JOINED`。那个码现在归为可重试
 *   （见 protocol.ts 的 errorRetry）：客户端会退避等旧连接退场再用同一凭据
 *   重登，那时才能拿到最新存档。30 秒是「掉线后最多多久才能用回自己的角色」。
 */
export const PING_INTERVAL_MS = 10_000
export const PONG_TIMEOUT_MS = 30_000

/**
 * 入场期限：连接建起来之后多久还没成功 `join` 就关掉。
 *
 * 客户端是在 `open` 回调里立刻发 join 的（见 client/net/Connection.ts），
 * 那条消息实测 161 字节，10 秒是它需要时间的几个数量级以上。
 * 这道闸挡的是「连上来什么都不说」的连接：开了 permessage-deflate 之后
 * 每条连接约 300KB 的滑动窗口（见 server/index.ts 那段注释），
 * 一千条闲连接就是 300MB，而那台机器只剩 800MB。
 */
export const JOIN_DEADLINE_MS = 10_000

/**
 * 发送缓冲上限与「持续超出」的判定时长。
 *
 * 64 KiB 的来处（20 人满房实测，scripts/measure-connection.mjs）：
 * - 每客户端线路出站 10.7 KB/s、19.6 条快照/秒、一条快照 557 字节；
 * - **健康连接的 `bufferedAmount` 并不总是 0**：zlib 走线程池，刚 send 出去
 *   还没压完的那几条挂在队列上，20ms 密采 9,600 个样本的 p95 是 8,599 字节、
 *   最大 12,307 字节。上限取 12KB 那个量级的话，满房时人人都会被判成慢连接。
 * - 64 KiB 是实测峰值的 5.3 倍，同时约等于这条连接自己 6 秒的快照量。
 *   积压 6 秒的世界状态早就没法靠插值抹平了（INTERP_DELAY_MS 才 100ms），
 *   断开让他重连、拿一份权威首帧，比继续给他发要快。
 *
 * 3 秒的「持续」：扫描每秒一次，也就是要连着三次采样都在上限之上。
 * 单次采样超限只说明刚好撞上一批还没压完的快照（上面那个 p95 就是它）。
 *
 * 一个客户端真的停止读取之后，回环上要 58 秒才填满内核缓冲、之后
 * `bufferedAmount` 按 10.7 KB/s 涨（实测 4.5KB → 19.3KB → 35.1KB，
 * 增速正好等于发送速率）—— 公网上没有这么大的缓冲，会涨得快得多。
 */
export const SEND_BUFFER_MAX_BYTES = 64 * 1024
export const SLOW_CONNECTION_GRACE_MS = 3_000

/**
 * 按可信来源地址限建连：桶容量 40，每秒回充 2 个。
 *
 * 40 的来处是**同一出口地址下的合法玩家**：房间上限 20 人，服务器重启回来的
 * 那一刻，家庭 NAT 或公司出口后面的 20 个人会在同一秒里各建一条连接。
 * 桶必须一次装得下这 20 条，再留一倍给「第一次撞上 ROOM_FULL、马上按退避
 * 序列又来一次」的那一批。
 *
 * 每秒 2 个 = 每分钟 120 条。20 个人正常玩一小时，每人的建连次数是「入场一次
 * 加偶发重连」；持续 120/分钟意味着那 20 个人每人每 10 秒就新建一条连接，
 * 已经是「所有人一直在断线重连」的样子。
 *
 * 这道闸保护的是服务器资源（socket 与压缩窗口），**不能据此认为旧页面会
 * 自己停下来** —— 部署新的静态文件不会替换掉已经打开的页面，它照样会按自己
 * 那套退避一直试；玩家刷新之后才走新的连接逻辑。
 */
export const CONNECT_BURST = 40
export const CONNECT_PER_SEC = 2

/**
 * 按角色凭据限入场尝试：桶容量 10，每 5 秒回充 1 个。
 *
 * 一个合法客户端每条连接只发一次 join。带 token 的重连最坏情形是整条退避
 * 序列走完（RECONNECT_DELAYS_MS 五档，31 秒内 6 次），10 个够它用两轮。
 * 这道闸挡的是同一份凭据被反复拿来试 —— 那条路上每次都要查一遍待保存记录
 * 与数据库，比单纯建一条连接贵得多。
 */
export const JOIN_ATTEMPT_BURST = 10
export const JOIN_ATTEMPT_PER_SEC = 0.2

/**
 * 连接扫描周期：期限判定、慢连接判定与限流表的清理都挂在这一个定时器上。
 *
 * 1 秒够细 —— 上面几个期限里最短的是 3 秒。**不能和游戏 tick 合并**：
 * tick 是 20Hz 的世界推进，把探活挂进去等于每秒给每个人发 20 次 ping，
 * 而且 ws 的 pong 是连接级事件，和房间里的玩家不是一一对应
 * （还没入场的连接没有玩家，已经入场的可能正在被移除）。
 */
export const CONNECTION_SWEEP_MS = 1_000

/** 升到下一级需要的经验。非正、非有限与小数等级一律按 1 级算 —— 否则
 * expToNext(0)=0 会在 grantExp 的 `p.exp >= expToNext(p.level)` 里直接送
 * 一次免费升级，负阈值更能一次连送好几级。与 attrsOf 同口径：先 floor 再夹下限。 */
export function expToNext(level: number): number {
  const lv = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1
  return 100 * lv
}

/**
 * 升级进度的统一口径。HUD 那条经验条与文字、人物页那行「经验 x / y」原本
 * 各算各的，抽成纯函数后两端共用一份：要加「还差多少」这类提示也只改一处。
 *
 * 文案刻意沿用 HUD 现在的「当前 / 门槛」写法，**不把 cur 夹到 need** ——
 * 快照里若带进一个超额的 exp，玩家看到的数字不该被函数悄悄改写；
 * 只把 ratio 夹在 0..1、remain 不小于 0，免得经验条画出格。
 */
export interface LevelProgress {
  cur: number
  need: number
  remain: number
  ratio: number
  text: string
}

export function levelProgress(level: number, exp: number): LevelProgress {
  const lv = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1
  const need = expToNext(lv)
  const cur = Number.isFinite(exp) && exp > 0 ? Math.floor(exp) : 0
  return {
    cur,
    need,
    remain: Math.max(0, need - cur),
    ratio: Math.max(0, Math.min(1, need > 0 ? cur / need : 0)),
    text: `${cur} / ${need}`,
  }
}
