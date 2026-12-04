import Phaser from 'phaser'
import { CLASSES, attackCdFor, castTimeOf, moveOf, skillsOf } from '../../shared/classes'
import { chargeProgress } from '../render/castCharge'
import {
  CATCHUP_GIVEUP_S, INPUT_SEND_MS, INTERP_DELAY_MS, MAX_CATCHUP_STEPS, MOB_R, PICKUP_RANGE,
  PLAYER_H, PLAYER_R, PLAYER_W, SIM_DT,
} from '../../shared/constants'
import { inRange, lockRangeOf, nearestLockable, type Lockable } from '../../shared/combat'
import { itemName, pickupNoticeText } from '../../shared/items'
import { BAJUN_EAST, pathTo, ringAt, type MapDef } from '../../shared/map'
import { BOARD, MERCHANT, SMITH, nearNpc } from '../../shared/npc'
import { nearWaystation } from '../../shared/waystation'
import { nearGatherNode } from '../../shared/gather'
import { GATHER_DEPTH, drawGatherNodes } from '../render/gatherNodes'
import { drawHomestead } from '../render/homestead'
import {
  HOMESTEAD_PREVIEW_AT, HOMESTEAD_PREVIEW_CELL_PX, HOMESTEAD_PREVIEW_LABEL,
  homesteadPreviewAnchor, homesteadPreviewCaption, homesteadPreviewCenter, homesteadPreviewLayout,
  homesteadPreviewSize,
  homesteadPreviewSeasonIndex, homesteadPreviewSeasonLine,
  homesteadPreviewFestivalKey, homesteadPreviewFestivalLine,
} from '../ui/homesteadPreview'
import type { HomesteadLayout } from '../../shared/homestead/types'
import { WorldMapView } from '../render/worldMapView'
import { equipBonus } from '../../shared/equip'
import { SLAM_RADIUS, SLAM_WINDUP_S } from '../../shared/mobs'
import { PROTOCOL_VERSION } from '../../shared/protocol'
import type {
  DropNet, FieldNet, GameEvent, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg,
} from '../../shared/protocol'
import type {
  ClassId, Command, Input, PlayerState, ProjKind, SimAction, Waypoint,
} from '../../shared/types'
import { KEY, Keys } from '../input/Keys'
import { Mouse } from '../input/Mouse'
import { STICK_CMD_MS, STICK_REACH, Touch } from '../input/Touch'
import { wantsTouchUi } from '../ui/touchLayout'
import { countOfItem } from '../ui/craftCount'
import { anyDropInRange } from '../ui/pickupReach'
import { ChatBox } from '../ui/ChatBox'
import { Menu } from '../ui/Menu'
import { Connection, serverUrl } from '../net/Connection'
import { ConnMask } from '../ui/connMask'
import { Interpolator } from '../net/Interpolator'
import { ServerClock } from '../net/ServerClock'
import { Reconciler, driftMode } from '../net/Reconciler'
import { lerpAngle, correctionDecay } from '../net/motionSmooth'
import { drawBackdrop } from '../render/Backdrop'
import { drawRim, rimCameraBounds } from '../render/rim'
import { drawSteles } from '../render/steles'
import { Ambient, windAt } from '../render/ambient'
import {
  drawAimDisc, drawClickMarker, drawSelectRing, markerProgress,
} from '../render/cursor'
import { drawDropIcon } from '../render/dropIcon'
import { Foliage } from '../render/foliage'
import { Tracks } from '../render/tracks'
import { SCORCH_DEPTH, Scorch, markForCast, markOfProj } from '../render/scorch'
import { drawGroundDetail } from '../render/ground'
import { COARSE, FINE, makeGrainLayer } from '../render/grain'
import {
  MAX_BAKE_TILE, TILE_MARGIN, tileGrid, tileWanted, type BakeTile,
} from '../render/tiles'
import {
  drawHpBar, drawScenery, makeBody, makeHpBar, makeLabel,
} from '../render/Sprites'
import { stackLabels } from '../render/labels'
import { installGrade } from '../render/postfx'
import {
  destroyStatusIcons, drawStatusIcons, iconRow, makeStatusTexts,
} from '../render/statusIcons'
import { depthOf, inView, screenY, Y_SCALE } from '../render/project'
import {
  CAM_DEADZONE_X, CAM_DEADZONE_Y, CAM_FOLLOW_LAMBDA,
  CAM_LOOKAHEAD_LAMBDA, CAM_LOOKAHEAD_MAX, CAM_LOOKAHEAD_REF_SPEED,
  cameraStep, lockFramingOffset, shakeForHit, shakeOverlap, type RigConfig,
} from '../render/cameraRig'
import { drawStatusAura } from '../render/statusAura'
import { drawEliteAura } from '../render/eliteAura'
import { ActorAnim, FIGURE_TOP, MOB_TOP, drawMob, drawPlayer } from '../render/Actors'
import { FLASH_MS, FlashBuffer, flashAmount } from '../render/hitFlash'
import { angleApproach } from '../render/angle'
import {
  FACING_RATE, attackHoldOf, chargePoseOf, dissolveDurationMs, dissolveOf,
  lerpAngle as lerpAngleMob, mobActionOf, mobConfigOf, mobFootDustOf, type MobAction,
} from '../render/mobStage'
import {
  drawCastTelegraphs, drawSlamTelegraph, playCastEffect, playDeathPuff, playFootDust,
  playKill, playSlam,
  groundAoeLanding, playHitSpark, playLevelUp, playProjectileBurst, popDamage,
  drawProjectile, projColor, projGlow, spawnProjectileTrail, disposeFxPool, type CasterPose,
} from '../render/Effects'
import { damageShakeFor, heavyHitOf, slamShakeFor } from '../render/impactFeel'
import { Hud } from '../ui/Hud'
import { bubbleMotion } from '../ui/slideMotion'
import { QuestBar } from '../ui/questBar'
import {
  storyBagCounts, storyAutoClaim, storyHudGuide, storyTalkedNearby,
} from '../../shared/storyQuestHud'
import { Guide, bagPageOpen } from '../ui/guide'
import { trackOf } from '../ui/targetSpots'
import { storyFocusPoint, storyFocusSpots } from '../ui/storyFocus'
import type { TargetSpots } from '../../shared/domain/targetSpots'
import type { StoryWaypoint } from '../../shared/storyQuestWaypoint'
import { worldStatusLine } from '../ui/worldMap'
import { DEPTH_UI, MINIMAP_SIZE, PANEL, minimapRect } from '../ui/hudLayout'
import { DEFAULT_HUD_PREFS, hudPrefVisible, type HudPrefs } from '../ui/hudPrefs'
import { fpsLabel } from '../ui/fpsLabel'
import { bakeMinimap, drawMinimapBlips, type MiniBlip } from '../render/minimap'
import { minimapLegendText } from '../ui/minimapLegend'
import { selfCellText } from '../ui/minimapSelfCell'
import {
  miniAoiRing, miniBandLine, miniEdgeHint, miniNorthMark, miniViewFrame, miniZoneTagsFor,
} from '../ui/minimapOverlay'
import { drawMinimapRing, drawMinimapView } from '../render/minimapOverlay'
import { edgeArrow } from '../render/edgeArrow'
import { TouchControls } from '../render/touchControls'
import { NpcLayer } from '../render/npc'
import { WaystationLayer } from '../render/waystation'
import { EdgeWatch, ZoneBanner, ZoneWatch, atMapEdge } from '../ui/zoneBanner'
import { NO_INSETS, readInsets, type Insets } from '../ui/safeArea'
import { fullscreenSupported } from '../ui/settings'
import { DayWatch, PHASE_TEXT, dayTimeOf, skyOf } from '../render/sky'
import { drawWeather, trackFadeMul, weatherAt, weatherVeil } from '../render/weather'
import { weatherName } from '../../shared/weather'
import { ACHIEVEMENTS, achievedIds } from '../../shared/achievement'
import { sfx } from '../audio/sfx'
import { shouldEmitWorldReady, type LoadStage } from '../ui/loadProgress'

interface SceneData {
  nickname: string
  cls: ClassId
  /** 入场加载遮罩的里程碑回调；老调用方（含单测）不传就不推进度 */
  onStage?: (stage: LoadStage) => void
}

/** 受击闪白持续多久。70ms 太短，人形整体闪白时看不清，拉到 110 */
/**
 * 视野判定给特效留的外扩余量（px）。
 *
 * 事件坐标是命中点，而表现会长出去一截：飘字往上飘 34px、爆炸圈半径几十、
 * 命中火花扩到 2.4 倍。给 120 是让「贴着屏幕边打的那一下」照样看得见，
 * 而不是在边界上突然消失。
 */
const FX_VIEW_MARGIN = 120

/**
 * 本地朝向的最大角速度，rad/s。**demo 自创的表现参数**：只决定转身在屏幕上
 * 用多久，不改权威 facing、移动方向或服务端判定。
 */
const TURN_RATE = 12

/**
 * 由字符串取一个稳定的相位（0..2π）。掉落物的上下浮动靠它错开——
 * 不错开的话满地掉落物同步起伏，像一片在呼吸的地板。
 */
function hashPhase(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0
  return ((h >>> 0) % 1000) / 1000 * Math.PI * 2
}

/** 闪白强度：结束前线性衰减，比"一开一关"更像被打了一下 */
/** id → 一个小整数，给「按实体错开相位」用。同一个 id 永远同一个数 */
function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997
  return h
}

interface RemoteView {
  /**
   * 怪的身体还是一个色块矩形；**玩家的身体整个画在 detail 里**，所以是 null。
   * 玩家换成人形之后矩形反而会从袍子里露出来，见 render/Actors.ts 的说明。
   */
  body: Phaser.GameObjects.Rectangle | null
  /** 人形 / 武器 / 配件。一人一块，深度跟着身体走，见 render/Actors.ts 的说明 */
  detail: Phaser.GameObjects.Graphics
  label: Phaser.GameObjects.Text
  bar: Phaser.GameObjects.Graphics
  /** 状态图标：一块 Graphics 画底衬与收缩条，一组复用的 Text 画那个字 */
  statusG: Phaser.GameObjects.Graphics
  statusTexts: Phaser.GameObjects.Text[]
  /** 受击闪白后要还原成什么色（怪用）；玩家的闪白走 flashUntil */
  tint: number
  /** 受击闪白结束的时间戳，单位与 scene.time.now 一致 */
  flashUntil: number
  /** 这一帧之前刚死的时刻；0 表示活着。用于塌陷过渡 */
  deadSince: number
  /** 步态、挥击、跑停缓动都攒在这里，一个角色一个 */
  anim: ActorAnim
  /** 上一帧画出来的朝向。跨快照用最短弧抹平，避免骤然换向时抽一下 */
  facing: number
  /** 怪出招保持窗口（毫秒时间戳）与上一帧动作，只在 mob 视图上用 */
  attackUntil?: number
  prevAction?: MobAction
}

interface ProjView {
  glow: Phaser.GameObjects.Arc
  /** 弹丸本体。形状按 kind 画，每帧重画一次以更新朝向 */
  body: Phaser.GameObjects.Graphics
  kind: ProjKind
  /** 上一帧的位置，用来推朝向。协议里没有速度字段 */
  lastX: number
  lastY: number
  angle: number
}

/** 点击落点标记活多久 */
const CLICK_MARK_MS = 480

/**
 * 守关精英在画面上放大多少。1.35 是「一眼看得出比同族大一圈、又不至于
 * 大到读作另一个物种」的量级；名字前缀才是主要的识别手段，见 renderMobs。
 */
const ELITE_SCALE = 1.35

/**
 * 菜单重排的最低间隔（ms）。菜单里的数字 10Hz 刷完全够读，而它每次都要
 * 整块 innerHTML 重排 —— 60Hz 下那是每秒 60 次 DOM 重建。
 */
const MENU_INTERVAL_MS = 100

const SMOOTH_MS = 100
/** demo 自创：远端朝向抹平窗口。快照 100ms 一帧，骤然换向时直接画会抽一下 */
const TURN_SMOOTH_MS = 80

/** 系统提示：第一条的屏幕 y、每条之间的行距、活多久、末尾淡出多久、最多同时几条 */
const NOTICE_Y = 90
const NOTICE_STEP = 26
const NOTICE_MS = 2600
const NOTICE_FADE_MS = 400
const NOTICE_MAX = 4
// 脚下的接触阴影原来是 GameScene 建的一个 Ellipse 对象（半径 PLAYER_W/2），
// 现在画在角色自己那块 Graphics 里，见 render/Actors.ts 的 actorShadow：
// 三处画法（玩家一个 Ellipse、怪各自一个硬边椭圆）统一成一套软阴影，
// 顺带每个角色少一个 GameObject。

export class GameScene extends Phaser.Scene {
  private nickname = ''
  private cls: ClassId = 'jianshi'
  private myId = ''

  private keys = new Keys(() => sfx.resume())
  private mouse = new Mouse()
  /** 触屏。**不做设备判定**：没收到触点就一个控件都不画，键鼠与触屏天然共存 */
  private touch = new Touch()
  private touchUi!: TouchControls
  /** 上次因为摇杆而补发移动命令的时刻 */
  private lastStickAt = 0
  /** 已经切进触屏模式了吗。切换只做一次，不每帧动 DOM */
  private touchSeen = false
  /**
   * 安全区（刘海 / home 条 / 圆角）。**每次 RESIZE 重读**——横竖屏切换会把
   * 四条边整个换位置。零安全区时全套 UI 与从前逐像素相同。
   */
  private insets: Insets = NO_INSETS
  /** 设备判定的结果。与「真的收到过触点」取或——插了触摸屏的桌面两条都算 */
  private touchWanted = false
  private conn!: Connection
  /**
   * 断线重连时那层遮罩。**状态不存在这里**：它每次都从 Connection 吐出来的
   * ConnState 现算（见 ui/connMask.ts 的 maskView），这一行只是装配
   */
  private connMask!: ConnMask
  private recon = new Reconciler()
  private interp = new Interpolator<PlayerNet>()
  /** ScaleManager 是游戏级的，场景自己记下挂过的监听，SHUTDOWN 时逐个摘掉 */
  private scaleHandlers: Array<[string, () => void]> = []

  private acc = 0
  private seq = 0
  private outbox: Input[] = []
  private lastSendAt = 0
  /** true 表示本地状态尚未建立（首次进入或刚重连），下一个快照用来重建 */
  private needsResync = true
  /** 入场加载遮罩的里程碑回调，来自 main.ts；没有就不推进度 */
  private onStage?: (stage: LoadStage) => void
  /** 世界首帧的信号只发一次——update 每帧都跑，不能每帧都推里程碑 */
  private worldReadySent = false
  /** 上次刷菜单的时刻。菜单是 10Hz，不跟着渲染帧走 —— 见 MENU_INTERVAL_MS */
  private lastMenuAt = 0

  private offsetX = 0
  private offsetY = 0
  private offsetLeftMs = 0

  /** 本帧待发的命令。一帧最多一条，被第一个子步消费 */
  private pendingCmd: Command | null = null
  /** 正在瞄的槽位，没在瞄是 -1。**不能用布尔**：瞄准期间按另一个键会张冠李戴 */
  private aimingSlot = -1
  /** 本帧采样出的远端玩家与怪，供拾取、追击与渲染共用 */
  private latestRemotes: PlayerNet[] = []
  private latestMobs: MobNet[] = []
  private clickMark: { x: number; y: number; at: number } | null = null

  private myFlashUntil = 0
  /** 屏幕外实体挨打时先记在这里，视图建出来时再领走闪白 */
  private readonly pendingFlash = new FlashBuffer()
  /** 本地玩家刚死的时刻；0 表示活着。死亡塌陷过渡用 */
  private myDeadSince = 0
  /** 渲染用的朝向：按最大角速度逼近快照 facing，NaN 表示首帧待初始化 */
  private myRenderFacing = NaN
  private myAnim!: ActorAnim
  private myDetail!: Phaser.GameObjects.Graphics
  private myLabel!: Phaser.GameObjects.Text
  private myBar!: Phaser.GameObjects.Graphics
  private myStatusG!: Phaser.GameObjects.Graphics
  /**
   * 一屏所有实体的**状态光环**共用这一块 Graphics（见 render/statusAura.ts）。
   * 一人一块的话同屏几十个实体就是几十个 Graphics；这里每帧 clear 一次、
   * 逐个实体往里画，对象数恒为一。
   */
  private fxAura!: Phaser.GameObjects.Graphics
  private myStatusTexts!: Phaser.GameObjects.Text[]
  private remotes = new Map<string, RemoteView>()
  private mobInterp = new Interpolator<MobNet>()
  /** 服务器 tick → 本地时钟。插值的采样点靠它落在同一条轴上 */
  private clock = new ServerClock()
  private mobViews = new Map<string, RemoteView>()
  /** 弹丸速度快、生命短，不做插值，直接用最新帧 */
  private latestProjectiles: ProjNet[] = []
  /** 阵法是常驻实体（活 duration 秒），每帧重画，不做插值 */
  private latestFields: FieldNet[] = []
  private projViews = new Map<string, ProjView>()
  /** 蓄气落点预警：一块常驻 Graphics 每帧重画，不按人建对象 */
  private fxTelegraph!: Phaser.GameObjects.Graphics
  /** 选中环、点击标记、技能指示圈，同样是一块常驻 Graphics */
  private fxCursor!: Phaser.GameObjects.Graphics
  /** 空气层：云影（地面之上）+ 飘物（角色之上）。见 render/ambient.ts */
  private ambient!: Ambient
  /** 会随风摆的草。只在摄像机附近长，无状态，见 render/foliage.ts */
  private foliage!: Foliage
  /** 脚印。一个环形缓冲 + 一块 Graphics，见 render/tracks.ts */
  private tracks!: Tracks
  /** 地面的元素残留（焦痕 / 霜 / 雷痕）。见 render/scorch.ts */
  private scorch!: Scorch
  private fxFrame = 0
  private hud!: Hud
  /** 锁定目标出画时的边缘箭头与距离（屏幕空间）。见 render/edgeArrow.ts */
  private targetArrowG!: Phaser.GameObjects.Graphics
  private targetArrowText!: Phaser.GameObjects.Text
  /** 小地图方框下方的颜色图例，和小地图一起显隐 */
  private miniLegend!: Phaser.GameObjects.Text
  /** 图例下方一行「你在哪一格」读数，和小地图一起显隐 */
  private miniCell!: Phaser.GameObjects.Text
  /** 小地图上缘正中的「北」字，和小地图一起显隐 */
  private miniNorth!: Phaser.GameObjects.Text
  /** 格号读数下一行的「离边」提示，贴近边时才有字。和小地图一起显隐 */
  private miniEdge!: Phaser.GameObjects.Text
  /** 「离边」再下一行：所在带与离外一带的步数。和小地图一起显隐 */
  private miniBand!: Phaser.GameObjects.Text
  /** 小地图上四个带字（竹溪古石）。x/y 相对方框原点，create 时算一次 */
  private miniZoneTexts: { t: Phaser.GameObjects.Text; x: number; y: number }[] = []
  /** 屏幕中上方的系统提示，从上到下按加入顺序排，各自到期消失 */
  private notices: Phaser.GameObjects.Text[] = []
  private lastSelf: SelfNet | null = null
  private chat!: ChatBox
  private bubbles = new Map<string, {
    text: Phaser.GameObjects.Text
    /** 气泡下方的尖角，一块小 Graphics */
    tail: Phaser.GameObjects.Graphics
    born: number
    until: number
  }>()
  private latestDrops: DropNet[] = []
  /** icon 是一块 Graphics（六种形按物品查表，见 render/dropIcon.ts），不再是色块矩形 */
  private dropViews = new Map<string, { icon: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text }>()
  private menu!: Menu
  /** 跨带播报与撞界提示。两个都是去抖状态机，见 ui/zoneBanner.ts */
  private zoneWatch = new ZoneWatch()
  private edgeWatch = new EdgeWatch()
  private banner!: ZoneBanner
  /**
   * 昼夜色罩。深度 800000：压在世界与飘尘（500000）之上、HUD（900000）之下——
   * 天色该盖住场景，但不该把血条也染蓝
   */
  private skyVeil!: Phaser.GameObjects.Rectangle
  /** 天气：一层全屏色罩 + 一块画雨丝 / 雾团 / 沙粒的 Graphics */
  private weatherVeilRect!: Phaser.GameObjects.Rectangle
  private weatherFx!: Phaser.GameObjects.Graphics
  /** 上一帧的天气名，用来只在**换天**时报一句 */
  private lastWeather = ''
  /**
   * 已经知道的成就。**null = 还没记过**，用来区分「第一帧」与「后来新拿到」——
   * 第一帧算出来的是这个角色已经攒下的全部，全报一遍等于一进游戏就刷一屏
   */
  private knownAchievements: Set<string> | null = null
  private dayWatch = new DayWatch()
  /** 最近一次快照的 tick。天色从它现算，不进协议 */
  private lastTick = 0
  /** 家园预览的节令行：换季时才重写（create 里建，update 里比对季节下标） */
  private hsLayout: HomesteadLayout | null = null
  private hsSeasonText: Phaser.GameObjects.Text | null = null
  private hsSeasonIdx = -1
  /** 家园预览的节令提示行：限时活动开始 / 结束时重写（key 为活动 id，空档为空串） */
  private hsFestivalText: Phaser.GameObjects.Text | null = null
  private hsFestivalKey: string | null = null
  /** 中心村的 NPC（摊子贴图 + 名字牌 + 走近时的提示），见 render/npc.ts */
  private npcs!: NpcLayer
  /** 九座驿站的桩 + 幡 + 名字牌，见 render/waystation.ts */
  private waystations!: WaystationLayer
  /** 采集点。**不烤贴图**：它要在「长着 / 收完了」之间切，见 render/gatherNodes.ts */
  private gatherG!: Phaser.GameObjects.Graphics
  /** 快照里那份「正在冷却」的 id。默认全长着 */
  private gathered = new Set<string>()
  private gatherHint!: Phaser.GameObjects.Text
  /** 全屏世界地图（M）。见 render/worldMapView.ts */
  private worldMap!: WorldMapView
  /**
   * 悬赏追踪条 + 新手提示。两块都是 DOM 覆盖层，见 ui/questBar.ts。
   * **状态不存在这里**：追踪从 `SelfNet.bounty` 现算，引导进度在 Guide 里
   * （按角色存 localStorage），这一行只是装配。
   */
  private quest!: QuestBar
  private guide = new Guide()
  /**
   * 主线已领步骤，只在内存（刷新重来）——真入存档要改协议 schema，
   * 属 tier 4，见 DEFERRED.md。规则全在 shared/storyQuestHud.ts，这里只存数组。
   */
  private storyClaimed: string[] = []
  /** 走到过的 NPC（只内存）。对话类主线的进度来源，见 storyTalkedNearby */
  private storyTalked: string[] = []
  /** 主线当前一步要在全屏地图上圈的刷新点 / 采集点。每次 syncQuest 现算，见 ui/storyFocus.ts */
  private storyFocus: TargetSpots | null = null
  /** 主线当前一步是找 NPC / 去驿站时要圈的那个点。同上，每次 syncQuest 现算 */
  private storyPoint: StoryWaypoint | null = null
  /**
   * 静态地面：烤好的块（下标 → 贴图）、待烤的块表、以及那批用来烤的
   * 源 Graphics（藏着不渲染）。见 bakeStatic 与 streamGroundTiles
   */
  private groundLayers: Phaser.GameObjects.GameObject[] = []
  private groundTiles: BakeTile[] = []
  private groundRt = new Map<number, Phaser.GameObjects.RenderTexture>()
  /** 第一批贴图烤完了吗。第一帧不限量，之后每帧只烤一块 */
  private groundPrimed = false
  /** 小地图与屏幕震动的开关，来自设置页 */
  private showMinimap = true
  private shakeOn = true
  /** HUD 显示开关（伤害 / 队伍 / 帧率），来自设置页；默认值与 hudPrefs 一致 */
  private hudPrefs: HudPrefs = { ...DEFAULT_HUD_PREFS }
  /** 左上角帧率小字。create 里建，默认隐藏，由「帧率显示」开关打开 */
  private fpsText!: Phaser.GameObjects.Text
  /**
   * 摄像机自己的逻辑中心（投影空间）。**不读 cam.scrollX**——Phaser 的震屏
   * 会把抖动写进 scroll，拿它当跟随状态会把震屏反馈进阻尼里越晃越远。
   * 首次进场 / 重连 / 瞬移时 camReady 清零，下一帧直接吸附到角色上。
   */
  private camX = 0
  private camY = 0
  private camReady = false
  /** 与 setBounds 同源的投影空间边界，给 clampCameraCenter 用 */
  private camBounds = { x: 0, y: 0, w: 0, h: 0 }
  /** 前瞻用的上一帧**原始**位置（不含纠偏偏移，避免纠偏那一下被当成冲刺） */
  private lastVelX = 0
  private lastVelY = 0
  private lookX = 0
  private lookY = 0
  /** 上一次震屏的时刻，给 shakeOverlap 算连击衰减 */
  private lastShakeAt = 0
  /** 小地图的静态层（烤好的贴图）与每帧重画的点层 */
  private miniBase!: Phaser.GameObjects.RenderTexture
  private miniBlips!: Phaser.GameObjects.Graphics

  constructor() {
    super('game')
  }

  init(data: SceneData): void {
    this.nickname = data.nickname
    this.cls = data.cls
    this.onStage = data.onStage
    // Scene 实例会被复用：重进一次必须把「首帧信号发过没」重置，
    // 否则 new init 之后 update 再也不会报 worldReady。
    this.worldReadySent = false
  }

  create(): void {
    const map = BAJUN_EAST
    // 摄像机活在投影空间：纵向被压过 Y_SCALE，边界要跟着压。
    // 边界比图**大一圈**，让出来的那一圈是图外的谷壁，见 render/rim.ts
    const cam = rimCameraBounds(map)
    this.camBounds = cam
    this.cameras.main.setBounds(cam.x, cam.y, cam.w, cam.h)
    // 后处理。**必须在 bakeStatic 之前装**：烤贴图那一帧会走一次完整渲染，
    // 装在后面的话第一帧是没调色的，肉眼看得见闪一下
    installGrade(this.cameras.main)
    // 同步烤图前推进里程碑。DOM 遮罩已经在 main.ts 的双 rAF 里画过一帧，
    // 这里把文案切到「描绘山川屋舍」，下一次绘制时玩家看到的就是它。
    this.onStage?.('baking')
    this.bakeStatic(map)

    this.fxTelegraph = this.add.graphics().setDepth(-5)
    this.fxCursor = this.add.graphics().setDepth(-4)
    // 云影压在**技能预警圈之下**（-6 < -5）：那些圈是要看清的判定范围，
    // 一块云影飘过去把圈压暗就成了误导。飘物在角色之上（它们飘在镜头与地面
    // 之间），但要低于系统提示与聊天气泡那一层（1000000+）
    this.ambient = new Ambient(
      this.add.graphics().setDepth(-6),
      this.add.graphics().setDepth(500000),
      map.spawnX, map.spawnY,
    )
    // 草压在光标提示之上（-3 > -4）：一撮草挡住选中环的一角是自然的，
    // 反过来「选中环画在草上面」读作那个圈浮在半空
    this.foliage = new Foliage(this.add.graphics().setDepth(-3), map)
    // 脚印压在草之下（-7 < -3）也压在云影之下（-7 < -6）：它是印在地面上的，
    // 草长在它上面、云影盖在它上面，都是对的
    this.tracks = new Tracks(this.add.graphics().setDepth(-7))
    // 元素残留压在脚印**之下**：地被烧焦了，脚印踩在焦土上
    this.scorch = new Scorch(this.add.graphics().setDepth(SCORCH_DEPTH))
    this.myDetail = this.add.graphics()
    this.myAnim = new ActorAnim(this.myId ?? 'self')
    this.myLabel = makeLabel(this, this.nickname, 'self')
    this.myBar = makeHpBar(this, PLAYER_W)
    this.myStatusG = this.add.graphics()
    // 压在角色之上（角色深度 = 世界 y ≤ 4801）、飘物与提示之下（500000）。
    // 画在角色上面是对的：毒泡与眩晕星本来就该浮在人前面
    this.fxAura = this.add.graphics().setDepth(400000)
    this.myStatusTexts = makeStatusTexts(this)

    this.hud = new Hud(this, this.cls, this.nickname)
    this.menu = new Menu(this.keys, (m) => this.conn.send(m))
    // 设置由 Menu 持有（纯客户端偏好，一个字段都不进协议），这里只接结果。
    // 会立刻回调一次当前值，所以开局就按存下来的设置生效
    this.menu.onSettingsChange((s) => {
      sfx.setVolume(s.volume)
      this.showMinimap = s.minimap
      this.shakeOn = s.shake
    })
    this.menu.onHudPrefsChange((p) => {
      this.hudPrefs = p
    })
    // 紧贴 HUD 面板右侧、与面板顶边对齐：面板占满了左上角，小字不能压在它上面
    this.fpsText = this.add.text(PANEL.x + PANEL.w + 8, PANEL.y, '', {
      fontSize: '11px', color: '#cfd8dc', stroke: '#1a1a1a', strokeThickness: 2,
    }).setScrollFactor(0).setDepth(DEPTH_UI + 6).setVisible(false)
    // 全屏走 Phaser 的 scale 管理器。**只能在用户手势里发起**，
    // 所以它挂在设置页那颗按钮的 click 上，而不是做成一个开局自动生效的设置
    // 任务栏上「用」与「图」两颗。触屏端 canvas 上那一簇位置全被占满了，
    // 所以这两个动作走 DOM 任务栏 —— 排版由浏览器算，不用管几何
    this.menu.onBarAction((a) => {
      if (a === 'use') this.interactHere()
      else {
        this.menu.close()
        this.worldMap.toggle()
      }
    })
    this.menu.onFullscreenToggle(() => {
      if (this.scale.isFullscreen) this.scale.stopFullscreen()
      else this.scale.startFullscreen()
    })
    // ScaleManager 是游戏级的，场景重启不会替我们摘监听。每条都记下来，
    // SHUTDOWN 时逐个 off，否则重进一次就多一份 RESIZE / 全屏回调。
    const onScale = (ev: string, fn: () => void) => {
      this.scale.on(ev, fn)
      this.scaleHandlers.push([ev, fn])
    }
    for (const ev of [
      Phaser.Scale.Events.ENTER_FULLSCREEN, Phaser.Scale.Events.LEAVE_FULLSCREEN,
    ]) {
      onScale(ev, () => this.menu.setFullscreen(this.scale.isFullscreen))
    }
    // 有些环境（微信/QQ 的内置浏览器、部分 WebView）声称支持却会拒掉请求。
    // 不接这条的话，玩家点了按钮什么都不发生，还以为是游戏卡了
    onScale(Phaser.Scale.Events.FULLSCREEN_UNSUPPORTED, () => {
      this.notice('这个浏览器不让全屏 —— 控件已按刘海与底部横条避让')
    })
    onScale(Phaser.Scale.Events.FULLSCREEN_FAILED, () => {
      this.notice('全屏被浏览器拒绝了')
    })
    // 小地图两层都活在**屏幕空间**：scrollFactor 0 才不会跟着摄像机跑掉。
    // 深度用 DEPTH_UI —— 低于它的话走到地图南边时竹子会画在小地图上
    this.miniBase = bakeMinimap(this, map, MINIMAP_SIZE)
      .setScrollFactor(0).setDepth(DEPTH_UI)
    this.miniBlips = this.add.graphics().setScrollFactor(0).setDepth(DEPTH_UI + 1)
    this.miniLegend = this.add.text(0, 0, minimapLegendText(), {
      fontSize: '10px', color: '#cbd3e6',
      stroke: '#05070b', strokeThickness: 2,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(DEPTH_UI + 2)
    this.miniCell = this.add.text(0, 0, '', {
      fontSize: '10px', color: '#ffe9a8',
      stroke: '#05070b', strokeThickness: 2,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(DEPTH_UI + 2)
    this.miniNorth = this.add.text(0, 0, '北', {
      fontSize: '10px', color: '#f4eedb',
      stroke: '#05070b', strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(DEPTH_UI + 2)
    this.miniEdge = this.add.text(0, 0, '', {
      fontSize: '10px', color: '#ffb8a0',
      stroke: '#05070b', strokeThickness: 2,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(DEPTH_UI + 2)
    this.miniBand = this.add.text(0, 0, '', {
      fontSize: '10px', color: '#cfe3b8',
      stroke: '#05070b', strokeThickness: 2,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(DEPTH_UI + 2)
    this.miniZoneTexts =miniZoneTagsFor(MINIMAP_SIZE).map((tag) => ({
      t: this.add.text(0, 0, tag.text, {
        fontSize: '10px', color: '#f4eedb',
        stroke: '#05070b', strokeThickness: 2,
      }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(DEPTH_UI + 2),
      x: tag.x,
      y: tag.y,
    }))
    // 锁定目标出画的边缘箭头。和小地图同一深度带，但盖在它上面一档
    this.targetArrowG = this.add.graphics().setScrollFactor(0).setDepth(DEPTH_UI + 5)
    this.targetArrowText = this.add.text(0, 0, '', {
      fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: '12px', color: '#ff9f8a',
      stroke: '#05070b', strokeThickness: 3,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(DEPTH_UI + 5).setVisible(false)
    this.banner = new ZoneBanner(this)
    this.npcs = new NpcLayer(this)
    this.waystations = new WaystationLayer(this)
    this.gatherG = this.add.graphics().setDepth(GATHER_DEPTH)
    // 家园地基预览：一份演示布局，进场画一次（静态，不参与每帧更新）。
    // 数据来自 shared/homestead 纯函数，画法走 client/render/homestead.ts
    const hsLayout = homesteadPreviewLayout()
    const hsSize = homesteadPreviewSize(hsLayout)
    const hsCenter = homesteadPreviewCenter()
    const hsAt = homesteadPreviewAnchor(hsLayout, hsCenter.x, hsCenter.y)
    drawHomestead(
      this.add.graphics().setDepth(depthOf(HOMESTEAD_PREVIEW_AT.y) + 0.4),
      hsLayout, hsAt.x, hsAt.y, HOMESTEAD_PREVIEW_CELL_PX,
    )
    this.add.text(HOMESTEAD_PREVIEW_AT.x, hsAt.y + hsSize.h + 8, HOMESTEAD_PREVIEW_LABEL, {
      fontSize: '12px', color: '#a8e6b6',
      stroke: '#05070b', strokeThickness: 3,
    }).setOrigin(0.5, 0).setDepth(depthOf(HOMESTEAD_PREVIEW_AT.y) + 1)
    // 标签下面的说明行：每行一个 Text，纵向排开（画法只管摆位，文案在 homesteadPreview）
    const hsCaption = homesteadPreviewCaption(hsLayout)
    hsCaption.forEach((line, i) => {
      this.add.text(HOMESTEAD_PREVIEW_AT.x, hsAt.y + hsSize.h + 26 + i * 14, line, {
        fontSize: '11px', color: '#c8d8c0',
        stroke: '#05070b', strokeThickness: 3,
      }).setOrigin(0.5, 0).setDepth(depthOf(HOMESTEAD_PREVIEW_AT.y) + 1)
    })
    // 节令行接在说明行之后。文字为空，首帧 update 里按当前 tick 写入
    this.hsLayout = hsLayout
    this.hsSeasonIdx = -1
    this.hsSeasonText = this.add.text(
      HOMESTEAD_PREVIEW_AT.x, hsAt.y + hsSize.h + 26 + hsCaption.length * 14, '', {
        fontSize: '11px', color: '#c8d8c0',
        stroke: '#05070b', strokeThickness: 3,
      },
    ).setOrigin(0.5, 0).setDepth(depthOf(HOMESTEAD_PREVIEW_AT.y) + 1)
    this.hsFestivalKey = null
    this.hsFestivalText = this.add.text(
      HOMESTEAD_PREVIEW_AT.x, hsAt.y + hsSize.h + 26 + (hsCaption.length + 1) * 14, '', {
        fontSize: '11px', color: '#e8d89a',
        stroke: '#05070b', strokeThickness: 3,
      },
    ).setOrigin(0.5, 0).setDepth(depthOf(HOMESTEAD_PREVIEW_AT.y) + 1)
    this.worldMap = new WorldMapView(this, map)
    // 追踪条那颗「查看位置」= 开全屏地图并圈出目标。**不做自动跑图 / 自动接交**：
    // 这一轮只答「在哪」，走过去仍然是玩家自己的事
    this.quest = new QuestBar({
      onSpots: () => {
        // 和按 M 同一条规矩：两块全屏覆盖叠在一起谁都读不清
        this.menu.close()
        this.worldMap.open()
      },
      onSkip: () => this.guide.skip(),
      onReplay: () => this.guide.restart(),
    })
    // 「按 E 收」那句提示。和 NpcLayer / WaystationLayer 一样是**一个**复用的
    // Text，不是每处一个 —— 同一时刻只可能站在一处跟前
    this.gatherHint = this.add
      .text(0, 0, '', {
        fontSize: '12px', color: '#cfe4ff', stroke: '#05070b', strokeThickness: 3,
      })
      // **挂在采集点下方**而不是上方。玩家收东西时正站在那一处上，
      // 而角色是从脚下往上画的 —— 提示放上面会和自己的名字、血条叠成一团
      .setOrigin(0.5, 0)
      .setVisible(false)
    this.skyVeil = this.add
      .rectangle(0, 0, 10, 10, 0x000000, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(800000)
    // 天气两层，都活在**屏幕空间**（scrollFactor 0）：雨与雾是镜头与世界之间
    // 的那层空气，不是世界里的物件 —— 世界空间画的话 9600×9600 要铺满全图。
    // 色罩压在天色之下（799998 < 800000）：天色是「几点了」，天气是
    // 「这会儿什么天」，反过来会把黄昏的暖橙洗掉
    this.weatherVeilRect = this.add
      .rectangle(0, 0, 10, 10, 0x000000, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(799998)
    this.weatherFx = this.add.graphics().setScrollFactor(0).setDepth(799999)

    this.keys.attach()
    this.mouse.attach(this)
    this.touch.attach(this)
    this.touchUi = new TouchControls(this, CLASSES[this.cls].moves.length)
    // 按设备**先**判一次，不等第一次触摸。理由见 ui/touchLayout.ts 的
    // wantsTouchUi：不提前挪开 DOM 任务栏的话，手机上的第一下必然点在它上面
    this.touchWanted = wantsTouchUi({
      coarse: window.matchMedia?.('(pointer: coarse)').matches ?? false,
      maxTouchPoints: navigator.maxTouchPoints ?? 0,
      search: window.location.search,
    })
    this.chat = new ChatBox((text) => this.conn.send({ t: 'chat', text }), this.keys)

    // 遮罩要在 Connection 之前建：第一条状态回调在 conn.open() 里就会发出来
    this.connMask = new ConnMask({
      onRetry: () => this.conn.retry(),
      // 「返回」= 重新加载页面回到入场页。**角色凭据留在 localStorage 里**，
      // 所以回去重新进来还是同一个角色（方案：终止时保留角色凭据）
      onBack: () => location.reload(),
    })

    this.conn = new Connection(serverUrl(), {
      onWelcome: (m) => {
        this.myId = m.playerId
        // 服务端比自己新：它肯收（MIN_CLIENT_VERSION 还容得下这一版），
        // 但新的槽位与目标字段这一版解释不了，所以说一句而不是闷头画
        if (m.ver !== PROTOCOL_VERSION) this.notice('服务器已更新，刷新页面用新版本')
        try {
          localStorage.setItem('sg_token', m.token)
        } catch {
          // 禁用存储或配额耗尽时，不能拦住引导绑定和连接状态重建。
        }
        // 引导记录按**角色凭据**分。装在这里而不是 create()：凭据要等
        // welcome 才知道，而重连换不了角色，所以重连再装一次是对的
        this.guide.bind(m.token)
        // 重连后本地状态与插值缓冲全部作废，由下一个快照重建。
        // seq 也要归零：新连接的服务端去重游标是 -1。
        this.needsResync = true
        this.seq = 0
        this.outbox = []
        this.interp.clear()
        this.mobInterp.clear()
        this.pendingFlash.clear()
        // 时钟也要清。重连后 offset 是按旧链路的延迟估的，留着会让
        // 采样点停在过去，画面上是「回到几秒前又追上来」
        this.clock.clear()
        // needsResync 期间 update 直接 return，这几块得手动擦掉旧的一帧
        this.fxTelegraph.clear()
        this.fxCursor.clear()
        this.pendingCmd = null
        this.aimingSlot = -1
        this.clickMark = null
        this.latestMobs = []
        this.latestRemotes = []
        this.latestFields = []
        // 表现视图也是上一段连接的遗留，同样要手动擦：弹丸的回收分支会给
        // 每颗旧弹丸补一团爆点（renderProjectiles 只认 latestProjectiles），
        // 不清的话重连后画面会凭空炸几下；掉落与气泡没有爆点，但也不该
        // 从上一段连接里接着活
        for (const v of this.projViews.values()) {
          v.body.destroy()
          v.glow.destroy()
        }
        this.projViews.clear()
        for (const v of this.dropViews.values()) {
          v.icon.destroy()
          v.label.destroy()
        }
        this.dropViews.clear()
        for (const b of this.bubbles.values()) {
          b.text.destroy()
          b.tail.destroy()
        }
        this.bubbles.clear()
      },
      onSnapshot: (m) => this.applySnapshot(m),
      onChat: (m) => this.showBubble(m.playerId, m.text),
      onEvents: (m) => { for (const ev of m.evs) this.showEvent(ev) },
      onError: (m) => this.notice(m.message),
      // 建连、入场、首帧、重试、终止全部在这一条上；场景只转发给遮罩，
      // 不自己再记一份「现在算不算在线」
      onState: (s) => {
        this.connMask.update(s)
        // 首次入场期间，连接状态本身就是加载的一个真实阶段：建连到首帧快照
        // 之间可能等好几秒，让遮罩显示「正在连入巴郡…」而不是停在场景就绪。
        // worldReadySent 保证重连时的回调不会再来动加载文案。
        if (!this.worldReadySent) this.onStage?.('connecting')
      },
    })

    let token: string | undefined
    try {
      token = localStorage.getItem('sg_token') ?? undefined
    } catch {
      // 与 Connection 的重连入口一致：本地凭据读不到仍允许入场。
    }
    this.conn.open({ nickname: this.nickname, cls: this.cls, token })

    // 窗口尺寸变了要重排屏幕空间的 UI。HUD 与技能栏每帧按当前尺寸重画，
    // 只有提示是「加进来时定好位置、之后不动」的，所以单独接一下。
    // 安全区也在这里重读：横竖屏切换、进出全屏都会走到这条
    onScale(Phaser.Scale.Events.RESIZE, () => {
      this.refreshInsets()
      this.layoutNotices()
    })
    this.refreshInsets()
    // 场景对象全部建好、连接已经发出去。还没到世界首帧：update() 里还要
    // 等首帧快照烤完地面才真正看得见东西，遮罩继续盖着。
    this.onStage?.('sceneReady')

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const [ev, fn] of this.scaleHandlers) this.scale.off(ev, fn)
      this.scaleHandlers = []
      // Scene.restart() 复用同一个实例：镜头 rig 全是实例字段，不清的话
      // 重进第一帧会拿上一局的逻辑中心当阻尼起点，画面从旧位置滑过来。
      // 跟 scale 监听 / fx 池一样，属于"场景自己手动清"的那一类。
      this.camReady = false
      this.camX = 0
      this.camY = 0
      this.lookX = 0
      this.lookY = 0
      this.lastVelX = 0
      this.lastVelY = 0
      this.lastShakeAt = 0
      this.camBounds = { x: 0, y: 0, w: 0, h: 0 }
      disposeFxPool(this)
      this.keys.detach()
      this.mouse.detach(this)
      this.touch.detach(this)
      this.conn.close()
      this.menu.destroy()
      this.chat.destroy()
      // DOM 覆盖层不跟着场景销毁，得自己摘 —— 不摘的话重进游戏会摆出第二条
      this.quest.destroy()
      this.connMask.destroy()
    })
  }

  private applySnapshot(m: Extract<ServerMsg, { t: 'snapshot' }>): void {
    const mine = m.players.find((p) => p.id === this.myId)
    if (!mine) return

    if (this.needsResync) {
      this.recon.init(this.netToState(mine, m.self))
      this.camReady = false
      this.needsResync = false
    } else {
      const prevX = this.recon.local.x
      const prevY = this.recon.local.y
      const drift = this.recon.reconcile(mine, m.self, m.ackSeq, BAJUN_EAST, this.targetPos())
      const mode = driftMode(drift)
      if (mode === 'smooth') {
        // 中等纠偏：视觉位置先留在原处，再用 100ms 平滑追上，避免可见瞬移
        this.offsetX = prevX - this.recon.local.x
        this.offsetY = prevY - this.recon.local.y
        this.offsetLeftMs = SMOOTH_MS
      } else if (mode === 'snap') {
        // 回城符这类**瞬移**：偏移清零、直接吸附。平滑追的话人会用 100ms
        // 横穿整张地图。摄像机也要跟着跳，否则它会一路滑过去
        this.offsetX = 0
        this.offsetY = 0
        this.offsetLeftMs = 0
        this.camReady = false
        this.cameras.main.centerOn(this.recon.local.x, screenY(this.recon.local.y))
      }
    }

    // 时间戳用**服务器 tick 折算出的时刻**，不用到达时刻。到达时刻会在
    // 主线程卡顿或链路排队时把几帧挤到同一毫秒，插值时间轴一压扁就是瞬移。
    // 见 client/net/ServerClock.ts 开头那段。
    const stamp = ServerClock.timeOf(m.tick)
    this.interp.push(stamp, m.players.filter((p) => p.id !== this.myId))
    this.mobInterp.push(stamp, m.mobs)
    this.clock.push(m.tick, performance.now())
    this.lastTick = m.tick
    this.latestProjectiles = m.projectiles
    this.latestFields = m.fields
    // 只有冷却中的那几处进快照，默认全长着
    this.gathered = new Set(m.gathered)
    this.latestDrops = m.drops
    this.lastSelf = m.self
  }

  /**
   * 系统提示。原来每条都往固定的 (宽/2, 90) 加一个 Text 且**从不销毁**，
   * 于是「升级！」「习得招式：…」连着来的时候几行字重叠成一团，
   * 而且会永远留在屏幕上。现在改成一个有寿命的竖排队列。
   */
  private notice(text: string): void {
    const t = this.add
      .text(this.scale.width / 2, NOTICE_Y, text, {
        fontSize: '18px',
        color: '#ffd479',
        // 提示压在场景之上、位置固定在屏幕中上方，而那一带可能是亮砂地、
        // 可能是深色屋顶。**描边 + 一块窄底板**是唯一能保证到处都读得清的组合：
        // 只描边在亮砂地上仍然发灰，只加底板在深色屋顶上又看不出边界
        stroke: '#100c04',
        strokeThickness: 4,
        backgroundColor: 'rgba(10,8,4,0.42)',
        padding: { x: 10, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(1000000)
      // 从上方滑入并弹一下。**一条提示凭空出现是看不见的**——眼睛只会注意
      // 到「动了一下」的东西，静态出现的字会被整幅画面淹掉
      .setScale(0.82)
    this.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.easeOut' })
    this.notices.push(t)
    // 只留最近几条。再多就算排开也会顶到 HUD 上去
    while (this.notices.length > NOTICE_MAX) this.dropNotice(this.notices[0])
    this.layoutNotices()
    this.tweens.add({
      targets: t,
      alpha: 0,
      delay: NOTICE_MS - NOTICE_FADE_MS,
      duration: NOTICE_FADE_MS,
      onComplete: () => this.dropNotice(t),
    })
  }

  private dropNotice(t: Phaser.GameObjects.Text): void {
    const i = this.notices.indexOf(t)
    if (i < 0) return
    this.notices.splice(i, 1)
    this.tweens.killTweensOf(t)
    t.destroy()
    this.layoutNotices()
  }

  /**
   * 最新一条排在最下面，读起来和聊天记录一个方向。
   *
   * **x 也要每次重设**：缩放模式是 RESIZE，窗口宽度会变，而提示是水平居中的。
   * 只设 y 的话改窗口大小之后提示会偏在一边。
   */
  private layoutNotices(): void {
    const cx = this.scale.width / 2
    this.notices.forEach((t, i) => t.setPosition(cx, NOTICE_Y + i * NOTICE_STEP))
  }

  /**
   * 事件坐标在不在视野内。屏幕外的**表现**一律不做 —— 见 render/project.ts
   * 的 inView：地图 9600×9600、视口 1280×720，八个人散开时房间里绝大多数
   * 伤害事件都在屏幕外，而每一条原来都要 new 一个 Text（Phaser 的 Text
   * 每次新建都要建 canvas 纹理并上传）、一个 Graphics、一个 tween 加一次音效。
   *
   * 余量给 FX_VIEW_MARGIN：爆炸圈、飘字会长出事件坐标之外一截，
   * 贴着屏幕边的那一下不该突然消失。
   */
  private visible(x: number, y: number): boolean {
    return inView(this.cameras.main, x, y, FX_VIEW_MARGIN)
  }

  private showEvent(ev: GameEvent): void {
    if (ev.type === 'cast') {
      /**
       * **地面残留走这一条路，自己那一发也走**（在下面那道 self 闸之前）。
       *
       * 为什么不走本地预测那条路（playLocalCast）：痕迹要落在**实际结算的
       * 那个点**上，而那个点是服务端夹出来的 —— 玩家点在射程外时
       * clampToRange 会把落点拉回射程边上。本地预测手上只有玩家点的原始坐标，
       * 从那儿留痕，痕就会和真正吃伤害的那个圈错开。
       *
       * 另一半理由是**只留一处**：两条路都留的话同一招会叠两层痕，越叠越黑。
       * 痕迹活 22 秒，晚半个 RTT 落地看不出来，所以统一走权威事件这一条。
       */
      if (this.visible(ev.x, ev.y)) this.dropMark(ev)
      // 自己的招在 predict 时就播过了；这里再播一遍会变成双影
      if (ev.playerId === this.myId) return
      // **挥手动作保留**：它只给一个已经存在的 view 写时间戳，成本接近零，
      // 而且是位置无关的表现 —— 镜头转回去时那个人还在挥手才是对的
      this.remotes.get(ev.playerId)?.anim.strike(this.time.now)
      if (this.visible(ev.x, ev.y)) playCastEffect(this, ev)
      return
    }
    if (ev.type === 'damage') {
      const onMe = ev.targetKind === 'player' && ev.targetId === this.myId
      // 「打实了」的门槛按等级无关的绝对值定：25 以上算重击。
      // 低级普攻十几点，技能几十点，这条线正好把两者分开。
      const heavy = heavyHitOf(ev.amount)
      // **闪白保留**，理由同 cast 的挥手：只是给已有的 view 打个时间戳
      this.flashTarget(ev.targetKind, ev.targetId)
      // 打在自己身上的一律不裁 —— 自己永远在屏幕正中
      if (onMe || this.visible(ev.x, ev.y)) {
        // 伤害飘字受设置页「伤害统计」开关控制：关掉只是不画数字，火花与音效照旧
        if (hudPrefVisible(this.hudPrefs, 'showDamage')) {
          popDamage(this, ev.x, ev.y, ev.amount, onMe ? '#ff6b6b' : '#ffe27a', heavy)
        }
        playHitSpark(this, ev.x, ev.y, onMe ? 0xff6b6b : 0xfff0b0, heavy)
        // 挨打和打人是两个音。同一个音的话，混战里分不出「我在挨打」
        sfx.play(onMe ? 'hurt' : 'hit')
      }
      // 屏幕震动**只在自己被打时**触发。每次打中怪都震会立刻晕。
      // 强度由 impactFeel 的纯函数按伤害分级（阈值以下逐值保持旧手感），
      // 再经 cameraRig 的 applyShake 做连击衰减——两批改动的守门都保留。
      if (onMe && this.shakeOn) {
        const sh = damageShakeFor(ev.amount)
        this.applyShake(sh.durationMs, sh.intensity)
      }
    }
    if (ev.type === 'slam') {
      if (this.visible(ev.x, ev.y)) {
        playSlam(this, ev.x, ev.y, ev.radius)
        sfx.play('slam')
      }
      // 震动**只在自己被圈进去时**：站在圈外看别人被砸不该晃镜头。
      // 判据用圈的几何而不是「有没有掉血」—— 掉血那条事件另走一路，
      // 而空砸（人躲开了）同样该有那一下地动的感觉，只是别晃到没被砸的人
      const me = this.recon.local
      // 砸地震动按离圈心的深度分级（impactFeel），圈外返回 null 不晃；
      // 经 applyShake 叠加连击衰减——保留 V 的分级与 X 的衰减两条守门。
      const slamSh = slamShakeFor(
        Math.hypot(me.x - ev.x, me.y - ev.y), ev.radius, PLAYER_R,
      )
      if (this.shakeOn && slamSh) {
        this.applyShake(slamSh.durationMs, slamSh.intensity)
      }
    }
    if (ev.type === 'heal' && ev.amount > 0 && this.visible(ev.x, ev.y)) {
      this.floatText(ev.x, ev.y, `+${ev.amount}`, '#7bf5a8')
    }
    if (ev.type === 'death') {
      // 打死的那一下：一个**向内收**的动作。playDeathPuff 画的是「倒下去」，
      // 这一层画的是「这一下完成了」——两者不是一件事
      const dying = ev.kind === 'mob'
        ? this.latestMobs.find((m) => m.id === ev.id)
        : this.latestRemotes.find((p) => p.id === ev.id)
      if (dying && this.visible(dying.x, dying.y)) {
        const elite = ev.kind === 'mob'
          && (this.latestMobs.find((m) => m.id === ev.id)?.elite ?? false)
        playKill(this, dying.x, dying.y, elite)
      }
      // **不能整条跳过**：puffTarget 里把视图从 mobViews 摘掉是状态变更，
      // 不是表现。屏幕外只跳过 tween 与尘土，摘除照做（见 puffTarget 的参数）
      this.puffTarget(ev.kind, ev.id)
      sfx.play('die')
    }
    if (ev.type === 'levelup') {
      // 画面表现给**每一个**升级的玩家，不只是自己：一屏里别人升级
      // 也是一条有用的信息（那儿有怪、那儿刷得快）
      const at = ev.playerId === this.myId
        ? { x: this.recon.local.x, y: this.recon.local.y }
        : this.latestRemotes.find((e) => e.id === ev.playerId)
      if (at && (ev.playerId === this.myId || this.visible(at.x, at.y))) {
        playLevelUp(this, at.x, at.y)
      }
      if (ev.playerId === this.myId) sfx.play('levelup')
    }
    if (ev.type === 'levelup' && ev.playerId === this.myId) {
      this.notice(`升级！Lv.${ev.level}`)
      // 这一级学到了什么，客户端自己算：skillsOf 是纯函数，
      // 所以不需要 learn 事件（第 2 轮删掉了那个协议字段）
      const before = skillsOf(this.recon.local.cls, ev.level - 1).length
      for (const m of skillsOf(this.recon.local.cls, ev.level).slice(before)) {
        this.notice(`习得招式：${m.name}`)
      }
    }
    if (ev.type === 'pickup' && ev.playerId === this.myId) {
      // 自动拾取是服务端替我捡的，本地没有「按下 C」那一刻可以出声。
      // 音效与手动那条路完全一样，两条路听起来就是同一件事
      sfx.play(ev.itemId === 'wuzhu' ? 'coin' : 'pickup')
      // 值得停一眼的（装备 / 秘籍 / 回城符）再报一行名字；钱药材料只出声，
      // 免得精英一次掉六件刷一屏。判据在共享纯函数里，与两端一致
      const line = pickupNoticeText(ev.itemId)
      if (line) this.notice(line)
    }
    if (ev.type === 'notice' && ev.playerId === this.myId) {
      this.notice(ev.text)
      // 买卖成交给「叮」，其余提示一律是「不行」——提示这条通道上
      // 只有这两类：要么成了，要么被拦下了
      sfx.play(/买入|卖出/.test(ev.text) ? 'coin' : 'deny')
    }
  }

  /**
   * 受击闪白。视图还没建出来（怪在屏幕外）时先按 id 记下，
   * 等它滚动进视野、视图建出来那一刻再领走——否则这次挨打在画面上完全丢失。
   */
  private flashTarget(kind: 'mob' | 'player', id: string): void {
    const now = this.time.now
    if (kind === 'mob') {
      const v = this.mobViews.get(id)
      if (v) v.flashUntil = now + FLASH_MS
      else this.pendingFlash.mark(id, now)
      return
    }
    if (id === this.myId) {
      this.myFlashUntil = now + FLASH_MS
      return
    }
    const v = this.remotes.get(id)
    if (v) v.flashUntil = now + FLASH_MS
    else this.pendingFlash.mark(id, now)
  }

  /** 死亡消散 */
  private puffTarget(kind: 'mob' | 'player', id: string): void {
    if (kind === 'mob') {
      const net = this.latestMobs.find((e) => e.id === id)
      if (!net) return
      const cfg = mobConfigOf(net.type)
      // 用**这只怪自己的那块 Graphics**演死亡，而不是另画一个通用的灰方块。
      // 原来怪一死视图立刻 destroy、只留一个矩形残影，读起来是「凭空消失」。
      // 现在把视图从 mobViews 里摘走（renderMobs 就不再管它），
      // 原地压扁淡出：纵向塌到 0.3、横向撑到 1.15，就是「瘫下去」。
      // 能这么做的前提是几何画在局部坐标、缩放绕自身原点——见 renderMobs 的注释。
      const v = this.mobViews.get(id)
      if (v) {
        // **摘除与销毁不受视野影响**：这是状态变更，不是表现。
        // 屏幕外跳掉的话这块视图就没人管了（renderMobs 只看 latestMobs）
        this.mobViews.delete(id)
        v.label.destroy()
        v.bar.destroy()
        // 状态图标跟着血条一起走：尸体上留着「毒」字很怪
        destroyStatusIcons(v.statusG, v.statusTexts)
        if (!this.visible(net.x, net.y)) {
          v.detail.destroy()
          return
        }
        // 终点与时长从纯函数取：普通怪仍是原来的 0.3/1.15/380，
        // 精英单独一套更慢更扁的节奏（守关精英的死法也该不一样）
        const end = dissolveOf(1, net.elite)
        this.tweens.add({
          targets: v.detail,
          scaleY: end.scaleY, scaleX: end.scaleX, alpha: end.alpha,
          duration: dissolveDurationMs(net.elite), ease: 'Cubic.easeIn',
          onComplete: () => v.detail.destroy(),
        })
        // 脚下扬两团土。playDeathPuff 那个通用灰方块不再需要——
        // 上面的压扁淡出就是它想表达的东西，而且是这只怪自己的形体
        playFootDust(this, net.x - cfg.rw * 0.25, net.y)
        playFootDust(this, net.x + cfg.rw * 0.25, net.y)
      }
      return
    }
    if (id === this.myId) {
      const p = this.recon.local
      playDeathPuff(this, p.x, p.y, PLAYER_W, PLAYER_H, CLASSES[this.cls].tint)
      return
    }
    const net = this.latestRemotes.find((e) => e.id === id)
    const v = this.remotes.get(id)
    if (net && v && this.visible(net.x, net.y)) {
      playDeathPuff(this, net.x, net.y, PLAYER_W, PLAYER_H, v.tint)
    }
  }

  private floatText(x: number, y: number, text: string, color: string): void {
    const sy = screenY(y) - PLAYER_H
    const t = this.add
      .text(x, sy, text, { fontSize: '15px', color })
      .setOrigin(0.5, 1)
      .setDepth(1000000)
    this.tweens.add({
      targets: t, y: sy - 34, alpha: 0, duration: 700,
      onComplete: () => t.destroy(),
    })
  }

  private netToState(net: PlayerNet, self: SelfNet): PlayerState {
    const moveTarget = self.moveTarget ? { ...self.moveTarget } : null
    return {
      id: net.id, nickname: net.nickname, cls: net.cls,
      x: net.x, y: net.y, vx: net.vx, vy: net.vy,
      facing: net.facing,
      hp: net.hp, maxHp: net.maxHp,
      level: net.level, exp: self.exp, wuzhu: self.wuzhu,
      visited: self.visited,
      inventory: self.inventory,
      equipped: { ...self.equipped },
      bounty: self.bounty ? { ...self.bounty } : null,
      stats: { ...self.stats },
      // combat / regenAcc 不进协议：客户端不预测治疗，hp 只走快照。
      // 本地这两份永远是 0，只是为了凑齐 PlayerState 的形状
      combat: 0,
      regenAcc: 0,
      moveTarget,
      // path 是派生状态、不进协议：重连或首次进场时按服务端的落点重算
      path: moveTarget ? pathTo(BAJUN_EAST, net.x, net.y, moveTarget.x, moveTarget.y) : [],
      targetId: self.targetId,
      castTarget: null,
      castSlot: -1,
      attackCd: self.attackCd, skillCds: [...self.skillCds],
      // acc 补 0：客户端不预测伤害，它永远跳不到（见 shared/status.ts）
      statuses: net.statuses.map((s) => ({ ...s, acc: 0 })),
      castRemain: self.castRemain,
      respawn: net.respawn, dead: net.dead, anim: net.anim,
    }
  }

  /** 锁定目标此刻在哪。客户端只有插值后的怪位置，误差上限见 StepCtx.targetPos 的注释 */
  private targetPos(): Waypoint | null {
    const id = this.recon.local.targetId
    if (!id) return null
    const m = this.latestMobs.find((e) => e.id === id)
    if (m) return m.dead ? null : { x: m.x, y: m.y }
    // 切磋对手也是合法的锁定目标，服务端那侧同样两种都解析
    if (id !== this.lastSelf?.duelFoe) return null
    const foe = this.latestRemotes.find((e) => e.id === id)
    return foe && !foe.dead ? { x: foe.x, y: foe.y } : null
  }

  /**
   * HUD 面板右下角那行的目标名。和 targetPos 同一处判据（锁的是活怪或切磋对手），
   * 但只读名字不读坐标 —— 名字来自怪物表/昵称，不必进协议。
   */
  /**
   * 锁定目标的血量与上限，给 HUD 面板那行写剩余百分比。
   * 找目标的口径与 hudTargetName 完全一样（怪 / 切磋对手），没找到返回 0 / 0。
   */
  private hudTargetVitals(): { targetHp: number; targetMaxHp: number } {
    const id = this.recon.local.targetId
    if (!id) return { targetHp: 0, targetMaxHp: 0 }
    const mob = this.latestMobs.find((e) => e.id === id && !e.dead)
    if (mob) return { targetHp: mob.hp, targetMaxHp: mob.maxHp }
    if (id === this.lastSelf?.duelFoe) {
      const foe = this.latestRemotes.find((e) => e.id === id && !e.dead)
      if (foe) return { targetHp: foe.hp, targetMaxHp: foe.maxHp }
    }
    return { targetHp: 0, targetMaxHp: 0 }
  }

  private hudTargetName(): string | null {
    const id = this.recon.local.targetId
    if (!id) return null
    const mob = this.latestMobs.find((e) => e.id === id && !e.dead)
    if (mob) {
      const cfg = mobConfigOf(mob.type)
      if (!cfg) return null
      return `${mob.elite ? '精英 ' : ''}${cfg.name}`
    }
    if (id === this.lastSelf?.duelFoe) {
      const foe = this.latestRemotes.find((e) => e.id === id && !e.dead)
      return foe ? foe.nickname : null
    }
    return null
  }

  /**
   * 世界坐标下离点击最近的可打目标。半径给 10px 余量，不然小怪很难点中。
   *
   * 切磋中时**对手也算**，而且**只有对手算**——点别的玩家什么都不该发生，
   * 这条正是「不存在偷袭」在客户端这一侧的表达。
   */
  private pickMob(wx: number, wy: number): string | null {
    let best: string | null = null
    let bestD = MOB_R + 10
    for (const m of this.latestMobs) {
      if (m.dead) continue
      const d = Math.hypot(m.x - wx, m.y - wy)
      if (d > bestD) continue
      bestD = d
      best = m.id
    }
    const foeId = this.lastSelf?.duelFoe
    if (foeId) {
      const foe = this.latestRemotes.find((e) => e.id === foeId && !e.dead)
      if (foe) {
        const d = Math.hypot(foe.x - wx, foe.y - wy)
        if (d <= bestD) best = foe.id
      }
    }
    return best
  }

  /**
   * 触屏：摇杆 → 移动命令，按钮 → 与键盘同一批动作，战场轻点 → 右键语义。
   *
   * 摇杆走的是**已有的 moveTo**，每 STICK_CMD_MS 朝手指指的方向补发一条
   * 落点在前方 STICK_REACH 的命令。设计文档 §3 原本要新增 `moveDir` 命令 +
   * 分轴滑墙，那要动模拟层、协议层与和解基准三处；复用 moveTo 一行模拟代码
   * 都不用改，也就不可能把两端跑散。代价是撞墙时绕路而不是贴墙滑。
   */
  private handleTouch(time: number): void {
    const l = this.touchUi.relayout(this.insets)
    this.touch.setLayout(l)
    const on = this.touchWanted || this.touch.active
    this.touchUi.setVisible(on)
    if (this.touchSeen !== on) {
      this.touchSeen = on
      // 桌面技能栏与触屏技能按钮都在屏幕底部，同时开着会叠在一起
      this.hud.setSkillBarVisible(!on)
      document.body.classList.toggle('touch', on)
      // 手机上第一次切进触屏模式时说一句全屏在哪儿。**只说一次**——
      // 「被浏览器地址栏挡住」是手机上最常见的第一印象，而全屏入口藏在
      // 设置页里，不提一句没人找得到
      if (on && fullscreenSupported() && !this.scale.isFullscreen) {
        this.notice('被浏览器挡住的话：设置页里可以全屏')
      }
    }
    if (!on) return

    for (const tap of this.touch.consumeTaps()) {
      if (this.chat.isOpen || this.menu.isOpen || this.worldMap.isOpen) break
      if (this.aimingSlot >= 0) {
        this.pendingCmd = { type: 'cast', slot: this.aimingSlot, x: tap.wx, y: tap.wy }
        this.aimingSlot = -1
        continue
      }
      // 战场轻点与右键同义：点到怪就锁定普攻，点到地就走过去
      const id = this.pickMob(tap.wx, tap.wy)
      if (id) {
        this.pendingCmd = { type: 'attackTarget', id }
      } else {
        this.pendingCmd = { type: 'moveTo', x: tap.wx, y: tap.wy }
        this.clickMark = { x: tap.wx, y: tap.wy, at: performance.now() }
      }
    }

    if (!this.chat.isOpen && !this.menu.isOpen && !this.worldMap.isOpen) {
      if (this.touch.consumePress('med')) this.useMedicine()
      if (this.touch.consumePress('pick')) this.tryPickup()
      if (this.touch.consumePress('atk')) this.attackNearest()
      for (let i = 0; i < CLASSES[this.cls].moves.length; i++) {
        if (this.touch.consumePress(`slot${i}`)) this.pressSlot(i)
      }
    } else {
      // UI 盖着时把触屏按钮的边沿就地清掉。不 consume 的话它们会一直排队，
      // 直到 UI 关上那一帧才放出来 —— 和键盘那道闸是同一件事
      this.touch.clearEdges()
    }

    const v = this.touch.moveVec
    if (v && !this.chat.isOpen && !this.menu.isOpen && !this.worldMap.isOpen) {
      if (time - this.lastStickAt >= STICK_CMD_MS) {
        this.lastStickAt = time
        const p = this.recon.local
        this.pendingCmd = {
          type: 'moveTo',
          x: p.x + v.ux * STICK_REACH,
          y: p.y + v.uy * STICK_REACH,
        }
      }
    } else if (this.lastStickAt !== 0) {
      // 松手即停。不发的话角色会一直走到 300px 外那个落点
      this.lastStickAt = 0
      this.pendingCmd = { type: 'stop' }
    }

    const p = this.recon.local
    const cls = CLASSES[this.cls]
    this.touchUi.draw({
      skillCds: p.skillCds,
      skillMax: cls.moves.map((m) => m.cd),
      locked: cls.moves.map((m) => m.level > p.level),
      unlockLevels: cls.moves.map((m) => m.level),
      attackCd: p.attackCd,
      attackMax: attackCdFor(p.cls, p.level, equipBonus(p.equipped)),
      canPick: anyDropInRange(this.latestDrops, p.x, p.y, PICKUP_RANGE),
      aiming: this.aimingSlot,
    }, this.touch.stickPose)
  }

  /**
   * 屏幕底部被控件占掉多少。桌面端是 undefined（走 bannerY 的默认值），
   * 触屏端按**最高那颗按钮的顶边**算 —— 技能在窄屏上会换到三四行
   */
  private get bottomUsed(): number | undefined {
    if (!this.touchSeen) return undefined
    const l = this.touchUi.relayout(this.insets)
    const top = Math.min(
      l.stick.y - l.stick.r,
      ...l.buttons.map((b) => b.y - b.r),
    )
    return this.scale.height - top
  }

  /** 重读安全区并把它交给各块 UI */
  private refreshInsets(): void {
    this.insets = readInsets(this.scale.width, this.scale.height)
    this.hud.layout(this.insets)
  }

  /** 锁定最近的怪并普攻。触屏那颗「攻」按钮走这条 —— 手机上点准一只怪不容易 */
  private attackNearest(): void {
    const p = this.recon.local
    let best: string | null = null
    let bestD = Infinity
    for (const m of this.latestMobs) {
      if (m.dead) continue
      const d = Math.hypot(m.x - p.x, m.y - p.y)
      if (d >= bestD) continue
      bestD = d
      best = m.id
    }
    if (best) this.pendingCmd = { type: 'attackTarget', id: best }
  }

  /**
   * 键盘输入。与 handleMouse / handleTouch 同一件事：**战场键在游戏 UI
   * 盖着的时候一律不落**。
   *
   * 菜单与聊天靠 `Keys.uiActive` 在 window 监听那一层挡（见 Keys.ts），
   * 而全屏地图是 canvas 上画的一层暗罩，它没有、也不该有 Keys 的引用 ——
   * 所以地图这道闸只能在这里补。地图开着时把游戏键**就地清掉**而不是
   * 留着：留着的话关图那一帧会把它们一次性补放出来。
   */
  private handleKeys(): void {
    // 全屏地图与菜单**互斥**：两块全屏覆盖叠在一起谁都读不清。
    // 开地图时先把菜单收起来，反之亦然
    if (this.keys.consumePress(KEY.map)) {
      this.menu.close()
      this.worldMap.toggle()
    }
    if (this.keys.consumePress(KEY.menu)) {
      this.worldMap.close()
      this.menu.toggle('char')
    }
    // 菜单开着时 Esc 收起它；地图开着时 Esc 收起地图。这两条必须在下面
    // 那道闸之前 —— 它们是「关掉盖着的那一层」的键，不是战场键
    if (this.menu.isOpen && this.keys.consumePress(KEY.cancel)) this.menu.close()
    if (this.worldMap.isOpen && this.keys.consumePress(KEY.cancel)) this.worldMap.close()
    if (!this.chat.isOpen && !this.menu.isOpen && this.keys.consumePress(KEY.chat)) this.chat.open()
    // 地图盖着的时候，游戏键就地清掉
    if (this.worldMap.isOpen) {
      this.keys.clearPresses()
      return
    }
    if (this.keys.consumePress(KEY.bag)) this.menu.toggle('bag')
    // E 键按**站在谁面前**分流：木牌前开悬赏页、驿站碑前开驿站页，
    // 其余情况开商店页。三处共用一个键，因为语义是同一个：
    // 「和面前这个东西打交道」。分流的顺序就是三者的排他性 ——
    // 布局保证了同一个位置不会既在木牌前又在驿站碑前
    if (this.keys.consumePress(KEY.shop)) this.interactHere()
    // uiActive 是 Menu/ChatBox 共写的一个布尔位：聊天开着时从任务栏开菜单，
    // 再按 Enter 收聊天，会把它清成 false 而菜单还开着。单靠它判会漏战场键，
    // 这里按覆盖层自己的状态再挡一道；F2/E 两条开页面键已在上面消费，不受影响。
    if (this.menu.isOpen || this.chat.isOpen) {
      this.keys.clearPresses()
      return
    }
    if (this.keys.consumePress(KEY.pickup)) this.tryPickup()
    if (this.keys.consumePress(KEY.useMedicine)) this.useMedicine()
    // 技能栏：数字键 1~7，下标就是槽位
    for (let i = 0; i < KEY.slots.length; i++) {
      if (this.keys.consumePress(KEY.slots[i])) this.pressSlot(i)
    }
    if (this.keys.consumePress(KEY.stop)) this.pendingCmd = { type: 'stop' }
  }

  /**
   * 把本帧的鼠标按下翻成一条命令。一帧只留最后一条——
   * 一个子步只能带一条命令，多的必然被覆盖，早丢早省事。
   */
  private handleMouse(): void {
    for (const press of this.mouse.consume()) {
      // 聊天、菜单、全屏地图这三层盖着的时候，战场点击一律不落
      if (this.chat.isOpen || this.menu.isOpen || this.worldMap.isOpen) continue

      if (this.aimingSlot >= 0) {
        // 指示器状态：左键确认落点，右键取消
        if (press.button === 'left') {
          this.pendingCmd = { type: 'cast', slot: this.aimingSlot, x: press.wx, y: press.wy }
        }
        this.aimingSlot = -1
        continue
      }

      if (press.button !== 'right') continue
      const id = this.pickMob(press.wx, press.wy)
      if (id) {
        this.pendingCmd = { type: 'attackTarget', id }
      } else {
        this.pendingCmd = { type: 'moveTo', x: press.wx, y: press.wy }
        this.clickMark = { x: press.wx, y: press.wy, at: performance.now() }
      }
    }
  }

  /** Q 键。需要落点的技能先进指示器，其余立即释放 */
  /** 按下技能栏的第 slot 格（0 基）。键位是数字键 1~7 */
  private pressSlot(slot: number): void {
    const p = this.recon.local
    const move = moveOf(p.cls, slot)
    // 这个职业没有这一格 —— 唤灵只有 3 招，按 4~7 什么都不该发生
    if (!move) return
    if (move.level > p.level) {
      this.notice(`${move.name} 需要 ${move.level} 级`)
      return
    }
    // CD 没走完就别发命令，省一次白跑的往返
    if (p.skillCds[slot] > 0) return
    // 需要玩家指方向或指落点的招式先进指示器
    const k = move.spec.kind
    if (k === 'ground_aoe' || k === 'line_aoe' || k === 'arrow_field' || k === 'trap_field') {
      this.aimingSlot = slot
      return
    }
    // 要锁定的招式（targeted / projectile）：没锁就自动锁一只，
    // 锁了但够不着就说一声。两种情况都不发命令，所以 CD 一点不烧
    const lockR = lockRangeOf(move.spec)
    if (lockR !== null) {
      // targetPos() 返回 null 就代表「没锁 / 锁的怪死了 / 锁的怪不在视野 /
      // 锁的玩家不是我的切磋对手」，正是要自动补锁的那几种情况
      const cur = this.targetPos()
      if (cur) {
        // 锁的是切磋对手时半径按玩家算。两个半径只差 2px，但射程边界上
        // 客户端与结算端用的必须是同一把尺子
        const curR = p.targetId === this.lastSelf?.duelFoe ? PLAYER_R : MOB_R
        if (!inRange(p.x, p.y, PLAYER_R, cur.x, cur.y, curR, lockR)) {
          this.notice(`${move.name} 打不到那么远`)
          return
        }
        this.pendingCmd = { type: 'cast', slot }
        return
      }
      const auto = nearestLockable(this.lockCandidates(), p.x, p.y, PLAYER_R, lockR)
      if (!auto) {
        this.notice(`${move.name} 附近没有目标`)
        return
      }
      this.pendingCmd = { type: 'cast', slot, targetId: auto }
      return
    }
    this.pendingCmd = { type: 'cast', slot }
  }

  /**
   * 自动锁定的候选：视野内的怪，切磋中再加上对手。
   *
   * **只有对手算，别的玩家不算** —— 与 pickMob / targetPos 两处同一条规则，
   * 「不存在偷袭」在第三个地方也得成立。切磋时旁边有野猪的话，
   * 谁近锁谁：对手一定在 DUEL_RANGE 内，野猪不一定。
   */
  private lockCandidates(): Lockable[] {
    const out: Lockable[] = this.latestMobs.map(
      (m) => ({ id: m.id, x: m.x, y: m.y, dead: m.dead, r: MOB_R }),
    )
    const foeId = this.lastSelf?.duelFoe
    if (foeId) {
      const foe = this.latestRemotes.find((e) => e.id === foeId)
      if (foe) out.push({ id: foe.id, x: foe.x, y: foe.y, dead: foe.dead, r: PLAYER_R })
    }
    return out
  }

  update(time: number, delta: number): void {
    // 帧率小字：读 Phaser 的实际帧率。放在离线判断之前，断线时仍然看得到读数。
    // `?.`：create 还没跑过（首帧前直接调 update 的单测场景）时文字对象不存在
    const showFps = hudPrefVisible(this.hudPrefs, 'showFps')
    this.fpsText?.setVisible(showFps)
    if (showFps) this.fpsText?.setText(fpsLabel(this.game.loop.actualFps))
    // **不在线就整帧不动。** 画面停在断线前的最后一帧（遮罩半透明，那一帧
    // 仍然看得见），同时战斗、交易与物品操作全部落空：这里不跑，按键就不会
    // 变成命令，也不会往 outbox 里攒 —— 攒下来的那些在恢复之后会一次性补发，
    // 而那正是方案要防的「重放断线期间的经济操作」。
    // 按键仍要清掉，不然断线十秒攒下的十几次按键会在接回的那一帧一起放出来。
    if (!this.conn.online) {
      this.keys.clearPresses()
      this.touch.clearEdges()
      // 鼠标同理：遮罩把点击挡在外面，但断线前最后一下按下可能还留在队列里
      this.mouse.consume()
      // 战场轻点也是同一件事：update 整帧不跑，留着的话接回那一帧会一起放出来
      this.touch.consumeTaps()
      return
    }
    if (this.needsResync) {
      // 首帧到达前不处理输入。攒下的按键/鼠标/触点一并丢掉，否则欢迎包到
      // 首帧之间按下的那几下会在首帧一起放出来 —— 与上面断线那条同一个理由。
      // 更糟的是这时候 recon 还是上一段连接（或未初始化）的状态，拿它去解释
      // 这些输入本身就是错的。
      this.keys.clearPresses()
      this.touch.clearEdges()
      this.touch.consumeTaps()
      this.mouse.consume()
      return
    }

    this.handleKeys()

    // 先采样：下面的子步循环要用 latestMobs 解析追击目标的位置，
    // 采样晚一步就会用上一帧的数据
    // 采样点也要落在服务器时间轴上。时钟还没建立起来（刚进场、刚重连）时
    // 给 +Infinity，Interpolator 会退化成「用最新一帧」——和换轴之前一样
    const srvNow = this.clock.now(performance.now())
    const at = srvNow === null ? Infinity : srvNow - INTERP_DELAY_MS
    this.latestRemotes = this.interp.sample(at)
    this.latestMobs = this.mobInterp.sample(at)

    this.handleMouse()

    // 固定步长采样：与服务器的 SIM_DT 逐位一致，是预测能收敛的前提。
    //
    // 攒得太多只有一种可能：标签页被切走过（rAF 停了）。那一段直接丢，
    // 追的话人会瞬间冲出一秒的距离。**其余情况一律追完**——
    // 少走的子步会变成位置落后，然后被纠偏拽回去，那就是「自己瞬移」。
    this.acc += delta / 1000
    if (this.acc > CATCHUP_GIVEUP_S) this.acc = 0
    let guard = 0
    while (this.acc >= SIM_DT && guard < MAX_CATCHUP_STEPS) {
      // 一帧的命令只喂给第一个子步，其余子步 cmd 为 null
      const cmd = this.pendingCmd
      this.pendingCmd = null
      const input: Input = { seq: this.seq++, cmd }
      // 本地出招不等服务器回包，预测出动作就立刻播特效
      for (const a of this.recon.predict(input, BAJUN_EAST, this.targetPos())) {
        this.playLocalCast(a)
      }
      this.outbox.push(input)
      this.acc -= SIM_DT
      guard++
    }
    // 撞上上限时**不清 acc**：剩下的留到下一帧继续追。清掉就又变成丢步了，
    // 而丢步正是上面要修的那件事。GIVEUP 那道闸已经挡住了真正该丢的量级。

    if (time - this.lastSendAt >= INPUT_SEND_MS && this.outbox.length > 0) {
      this.conn.send({ t: 'input', inputs: this.outbox })
      this.outbox = []
      this.lastSendAt = time
    }

    this.handleTouch(time)
    this.keys.clearPresses()
    this.touch.clearEdges()
    // 光环层每帧只 clear 一次，后面 renderSelf / renderRemotes / renderMobs
    // 各自往里加。**顺序要紧**：clear 必须在第一个画的人之前
    this.fxAura.clear()
    this.renderSelf(delta)
    // 空气层跟着摄像机走。摄像机在投影空间，纵向除回 Y_SCALE 拿世界 y
    const cam = this.cameras.main
    const camWx = cam.scrollX + cam.width / 2
    const camWy = (cam.scrollY + cam.height / 2) / Y_SCALE
    this.ambient.update(delta, camWx, camWy, weatherAt(this.lastTick))
    // 视野的**世界**尺寸：横向就是摄像机宽度，纵向要除回 Y_SCALE
    this.foliage.update(delta, camWx, camWy, cam.width / cam.zoom, cam.height / cam.zoom / Y_SCALE)
    this.tracks.draw(this.time.now, trackFadeMul(weatherAt(this.lastTick)))
    this.scorch.draw(this.time.now)
    this.renderRemotes()
    this.renderMobs()
    this.renderProjectiles()
    this.renderDrops()
    this.renderBubbles()
    this.renderTelegraphs()
    this.renderCursor()
    this.renderMinimap()
    this.renderTargetArrow()
    this.renderZone(delta)
    this.npcs.update(this.recon.local.x, this.recon.local.y, this.time.now)
    this.waystations.update(this.recon.local.x, this.recon.local.y)
    const node = drawGatherNodes(
      this.gatherG, this.gathered,
      this.recon.local.x, this.recon.local.y,
      (x, y) => this.visible(x, y),
    )
    if (node) {
      const ready = !this.gathered.has(node.id)
      this.gatherHint
        .setText(ready ? `按 E 收 ${itemName(node.item)}` : '这一处还没长回来')
        .setPosition(node.x, screenY(node.y) + 12)
        .setDepth(depthOf(node.y) + 1)
        .setColor(ready ? '#cfe4ff' : '#8b90a0')
        .setVisible(true)
    } else {
      this.gatherHint.setVisible(false)
    }
    this.renderSky()
    this.checkAchievements()
    this.streamGroundTiles()
    // 地面首帧刚烤完，这才是「世界真的能看了」。放到 streamGroundTiles 之后
    // 才判：放在 update 一开头的话，地面还是空的就先报了就绪，遮罩晚两帧摘掉
    // 时露出的是没铺完的深色地面。三个前提收在纯函数里，避免判断散在分支中。
    if (shouldEmitWorldReady(this.worldReadySent, {
      online: this.conn.online,
      needsResync: this.needsResync,
      groundBaked: this.groundPrimed,
    })) {
      this.worldReadySent = true
      this.onStage?.('worldReady')
    }
    this.worldMap.update({
      viewW: this.scale.width,
      viewH: this.scale.height,
      visited: this.recon.local.visited,
      selfX: this.recon.local.x,
      selfY: this.recon.local.y,
      facing: this.recon.local.facing,
      bounty: this.lastSelf?.bounty ?? null,
      story: this.storyFocus,
      storyPoint: this.storyPoint,
      status: worldStatusLine(
        this.lastTick, ringAt(this.recon.local.x, this.recon.local.y),
      ),
    })

    if (this.lastSelf) {
      const p = this.recon.local
      this.hud.update({
        hp: p.hp, maxHp: p.maxHp, level: p.level,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu,
        attackCd: p.attackCd, skillCds: p.skillCds,
        castRemain: p.castRemain, castSlot: p.castSlot,
        targetName: this.hudTargetName(),
        ...this.hudTargetVitals(),
        dead: p.dead, respawn: p.respawn,
        medicine: countOfItem(this.lastSelf.inventory, 'jinchuangyao'),
      })
      // 菜单降到 MENU_HZ。它每次 update 都要整块 innerHTML 重排，而
      // hp / exp / attackCd 每帧都在动，所以浅比较救不了「角色页开着」。
      // 节流放在**调用点**而不是 Menu 内部：这样菜单关着时连 MenuView 都不构造
      // （光那个 others 数组就是每帧一次 map）。
      // HUD 保持 60Hz —— CD 圈要转，10Hz 的转圈看得出来是一格一格的。
      if (this.menu.isOpen
        && (time - this.lastMenuAt >= MENU_INTERVAL_MS || !this.menu.hasData)) {
        this.lastMenuAt = time
        this.menu.update({
        cls: p.cls, nickname: this.nickname, level: p.level,
        hp: p.hp, maxHp: p.maxHp,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu,
        inventory: this.lastSelf.inventory,
        equipped: p.equipped,
        // 本地那份：remain 每子步都在递减，所以菜单里的秒数是流畅的
        statuses: p.statuses,
        // 用本地预测位置判：菜单每帧重画，等快照的话走到摊前还要等半个 RTT
        // 按钮才亮。真正的闸在服务端
        nearMerchant: nearNpc(MERCHANT, p.x, p.y),
        nearSmith: nearNpc(SMITH, p.x, p.y),
        bounty: p.bounty,
        nearBoard: nearNpc(BOARD, p.x, p.y),
        atStation: nearWaystation(p.x, p.y),
        visited: p.visited,
        storyClaimed: this.storyClaimed,
        selfX: p.x, selfY: p.y,
        myId: this.myId,
        party: this.lastSelf.party,
        invitedBy: this.lastSelf.invitedBy,
        duelFoe: this.lastSelf.duelFoe,
        duelInvitedBy: this.lastSelf.duelInvitedBy,
        others: this.latestRemotes.map((r) => ({
          id: r.id, nickname: r.nickname, cls: r.cls, level: r.level, kills: r.kills,
        })),
        stats: this.lastSelf.stats,
        })
      }
      // **必须排在 menu.update 之后。** 追踪条那一块会往设置页里补挂一行
      // 「新手引导 / 重看」，而 Menu.render() 整块重写 innerHTML —— 排在前面的话
      // 补挂的那一行会被同一帧冲掉。拍图验过：设置页上一行都看不到，
      // 而按键那条路又能偶尔碰上「这一帧菜单没重画」（它只有 10Hz），
      // 于是表现成时好时坏
      this.syncQuest(this.lastSelf, p)
    }
  }

  /**
   * 悬赏追踪条与新手提示。**只做装配与转发**，规则在 shared/domain/guide.ts
   * 与 shared/domain/targetSpots.ts，显示在 ui/questBar.ts。
   *
   * 引导**按已经做到的状态推进，不按按过哪个键**：按了键被服务端拒掉的那一下
   * 不算做到（「太远了」「还没学会招式」都会被拒），而玩家会觉得「我明明按了」。
   * 所以五条的判据取的都是一个正在发生的状态 —— 在走路、锁着目标、背包页
   * 开着、手上有悬赏、交差数大于零。这也是为什么引导不需要第二份进度记录：
   * 除了「本机做过哪几条」这一点偏好，其余全是从快照与本地预测现读的。
   */
  private syncQuest(self: SelfNet, p: PlayerState): void {
    // 老角色判定要等第一份快照（等级与战绩在里面）。bind 之后只生效一次
    this.guide.seed({
      level: p.level, kills: self.stats.kills, bounties: self.stats.bounties,
    })
    if (p.path.length > 0) this.guide.record('move')
    if (p.targetId !== null) this.guide.record('attack')
    if (bagPageOpen()) this.guide.record('bag')
    if (self.bounty !== null) this.guide.record('bounty')
    if (self.stats.bounties > 0) this.guide.record('claim')
    // 认「地图开着」这个状态而不是某颗键：键盘 M、触屏「图」、追踪条「查看位置」
    // 三条路都算做到，按过哪个键从来不是这条引导要教的事
    if (this.worldMap.isOpen) this.guide.record('map')
    // 主线是纯派生层：背包折成计数、做满的步骤在内存里领掉，引导优先显示主线。
    // 全通时 storyGuide 是空串，回落到原有新手引导，既有行为一字不改。
    const storyAchieve = { level: p.level, stats: self.stats, visited: p.visited }
    // 对话目标靠「站在 NPC 跟前」这个正在发生的状态记下来——没有 talked 通道
    // 的话链首那条永远 0/1，自动领奖与全通兜底都成了死代码
    this.storyTalked = storyTalkedNearby(p.x, p.y, this.storyTalked)
    const storyChannels = {
      items: storyBagCounts(self.inventory),
      talked: this.storyTalked,
    }
    this.storyClaimed = storyAutoClaim(this.storyClaimed, { ...storyAchieve, ...storyChannels })
    const storyGuide = storyHudGuide(this.storyClaimed, storyAchieve, storyChannels)
    this.storyFocus = storyFocusSpots(this.storyClaimed, storyAchieve, storyChannels)
    this.storyPoint = storyFocusPoint(this.storyClaimed, storyAchieve, storyChannels)
    this.quest.update({
      guide: storyGuide || this.guide.hint(this.touchSeen),
      // 追踪条的内容从 `SelfNet.bounty` 现算，不存第二份任务进度 ——
      // 存了就会出现「追踪条说 4/5、悬赏页说 3/5」，而两者谁对得看快照
      track: trackOf(self.bounty),
      guideState: this.guide.statusText,
      viewW: this.scale.width,
      viewH: this.scale.height,
      insets: this.insets,
      bottomUsed: this.bottomUsed ?? null,
      touch: this.touchSeen,
    })
  }

  /**
   * 昼夜色罩。一整层全屏矩形，颜色与浓度按当前时刻查表。
   * 尺寸每帧跟着窗口走 —— RESIZE 模式下画布随时会变。
   */
  private renderSky(): void {
    const t = dayTimeOf(this.lastTick)
    const sky = skyOf(t)
    this.skyVeil
      .setSize(this.scale.width, this.scale.height)
      .setFillStyle(sky.color, sky.alpha)
    const changed = this.dayWatch.step(t)
    if (changed) this.notice(PHASE_TEXT[changed])

    // 天气。和天色同一套论证：从 tick 现算，不进协议
    const w = weatherAt(this.lastTick)
    const veil = weatherVeil(w)
    this.weatherVeilRect
      .setSize(this.scale.width, this.scale.height)
      .setFillStyle(veil.color, veil.alpha)
    // 雨丝倾角问全局风：草往哪边倒，雨就往哪边斜
    drawWeather(this.weatherFx, w, this.time.now, this.scale.width, this.scale.height,
      windAt(this.time.now / 1000))
    // 只在**换天**时报一句。每帧比一次 id 就够 —— 强度是连续的，id 不是
    if (w.id !== this.lastWeather) {
      // 开局那一次不报：玩家刚进来，第一条提示该是别的
      if (this.lastWeather !== '') this.notice(`天色变了 —— ${weatherName(w.id)}`)
      this.lastWeather = w.id
    }
    // 节令行：季节从 tick 现算，只在换季时重写一次（与天气同一套论证，不进协议）
    const season = homesteadPreviewSeasonIndex(this.lastTick)
    if (season !== this.hsSeasonIdx && this.hsSeasonText && this.hsLayout) {
      this.hsSeasonIdx = season
      this.hsSeasonText.setText(homesteadPreviewSeasonLine(this.hsLayout, this.lastTick))
    }
    // 节令提示：限时活动开始 / 结束时重写，空档清掉上一条
    const fest = homesteadPreviewFestivalKey(this.lastTick)
    if (fest !== this.hsFestivalKey && this.hsFestivalText) {
      this.hsFestivalKey = fest
      this.hsFestivalText.setText(homesteadPreviewFestivalLine(this.lastTick))
    }
  }

  /**
   * 跨带播报与撞界提示。两件事都只看**本地预测的位置**，不等服务端——
   * 它们是表现，早半个 RTT 报出来没有任何代价。
   */
  private renderZone(delta: number): void {
    const p = this.recon.local
    const crossed = this.zoneWatch.step(ringAt(p.x, p.y), delta)
    if (crossed) {
      this.banner.show(crossed, this.time.now)
      sfx.play('zone')
    }
    // 触屏下底部被摇杆与几行技能按钮占掉一大块，横幅要让到它们上面
    this.banner.update(
      this.time.now, this.scale.width, this.scale.height, this.bottomUsed,
    )

    // 只在**还在往前走**的时候报。站在墙根发呆的人已经知道自己走不动了，
    // 每 8 秒给他弹一条属于噪音
    const pushing = p.path.length > 0 && atMapEdge(p.x, p.y)
    if (this.edgeWatch.step(pushing, delta)) {
      this.notice('巴郡东郊到头了 —— 再往外是谷壁')
    }
  }

  /**
   * 小地图。静态那层是一张烤好的贴图，这里只负责**把它挪到当前窗口的右上角**
   * 并重画上面那几个点。窗口窄到放不下时两层一起隐藏，见 minimapRect。
   */
  private renderMinimap(): void {
    const rect = this.showMinimap
      ? minimapRect(this.scale.width, this.insets, this.scale.height)
      : null
    if (!rect) {
      this.miniBase.setVisible(false)
      this.miniBlips.setVisible(false).clear()
      this.miniLegend.setVisible(false)
      this.miniCell.setVisible(false)
      this.miniNorth.setVisible(false)
      this.miniEdge.setVisible(false)
      this.miniBand.setVisible(false)
      for (const z of this.miniZoneTexts) z.t.setVisible(false)
      return
    }
    this.miniBase.setVisible(true).setPosition(rect.x, rect.y)
    this.miniBlips.setVisible(true)
    this.miniLegend.setVisible(true).setPosition(rect.x + rect.w, rect.y + rect.h + 4)

    // 北字压在方框上缘正中；坏方框返回 null 时隐藏
    const north = miniNorthMark(rect)
    this.miniNorth.setVisible(north !== null)
    if (north) this.miniNorth.setPosition(north.x, north.y)
    // 四带字标：相对方框原点的位置在 create 时已算好，这里只平移到当前方框
    for (const z of this.miniZoneTexts) {
      z.t.setVisible(true).setPosition(rect.x + z.x, rect.y + z.y)
    }

    const p = this.recon.local
    // 格号读数压在图例下一行；坏坐标时文字为空，整行等于隐藏
    this.miniCell.setVisible(true)
      .setPosition(rect.x + rect.w, rect.y + rect.h + 18)
      .setText(selfCellText(p.x, p.y))
    // 离边提示压在格号下一行；离边远时为空串，整行等于隐藏
    this.miniEdge.setVisible(true)
      .setPosition(rect.x + rect.w, rect.y + rect.h + 32)
      .setText(miniEdgeHint(p.x, p.y))
    // 最底下一行：所在带与离外一带的步数；坏坐标时为空串
    this.miniBand.setVisible(true)
      .setPosition(rect.x + rect.w, rect.y + rect.h + 46)
      .setText(miniBandLine(p.x, p.y))
    const blips: MiniBlip[] = [
      { kind: 'self', x: p.x, y: p.y, facing: p.facing },
    ]
    const mates = new Set(this.lastSelf?.party ?? [])
    for (const r of this.latestRemotes) {
      blips.push({ kind: mates.has(r.id) ? 'mate' : 'player', x: r.x, y: r.y })
    }
    // 死了的怪不画。地上躺着的那只在小地图上和活的一模一样，
    // 而玩家看小地图是为了找活的打
    for (const m of this.latestMobs) {
      if (!m.dead) blips.push({ kind: 'mob', x: m.x, y: m.y })
    }
    for (const d of this.latestDrops) blips.push({ kind: 'drop', x: d.x, y: d.y })
    drawMinimapBlips(this.miniBlips, rect, blips)
    // 可见范围圈在点之后画（drawMinimapBlips 会 clear）；只描边，不盖住自己的点
    drawMinimapRing(this.miniBlips, miniAoiRing(rect, p))
    // 「当前画面」框：镜头所见的世界矩形（上一帧 worldView）投进小地图
    const wv = this.cameras.main.worldView
    drawMinimapView(this.miniBlips, miniViewFrame(rect, wv && {
      x: wv.x, y: wv.y, w: wv.width, h: wv.height,
    }))
  }

  /**
   * 锁定目标出画时的边缘箭头（mobile-touch-support §4.3 补偿 2）。
   * 竖屏横向只看到 ±210 世界单位，游侠射程却有 330 —— 目标打得到却看不见。
   * 位置 / 朝向 / 距离全由纯函数 edgeArrow 算，这里只把三角形画出来。
   */
  private renderTargetArrow(): void {
    const g = this.targetArrowG
    g.clear()
    const tp = this.targetPos()
    const view = this.cameras.main.worldView
    const a = tp === null ? null : edgeArrow({
      view: { x: view.x, y: view.y, w: view.width, h: view.height },
      tx: tp.x, ty: tp.y,
      sx: this.recon.local.x, sy: this.recon.local.y,
    })
    if (a === null) {
      this.targetArrowText.setVisible(false)
      return
    }
    // 一个小三角，尖角朝目标。半径 9，留白 24 容得下它和数字
    const r = 9
    const tipX = a.x + Math.cos(a.angle) * r
    const tipY = a.y + Math.sin(a.angle) * r
    const leftX = a.x + Math.cos(a.angle + 2.5) * r
    const leftY = a.y + Math.sin(a.angle + 2.5) * r
    const rightX = a.x + Math.cos(a.angle - 2.5) * r
    const rightY = a.y + Math.sin(a.angle - 2.5) * r
    g.fillStyle(0xff9f8a, 0.92)
    g.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY)
    this.targetArrowText
      .setText(a.distance)
      .setPosition(a.x, a.y + 12)
      .setVisible(true)
  }

  /**
   * 本地预测出的一次出招。守卫条件与服务端 pushCastEvent 保持一致，
   * 否则会出现「服务器没结算，本地却闪了一下」。
   */
  private playLocalCast(a: SimAction): void {
    // 状态跳不是出招：它没有 tx/ty，也不该挥手或放特效。
    // 伤害由服务端算，飘字跟着 damage 事件来，这里什么都不用做。
    if (a.type === 'statusTick') return
    const p = this.recon.local
    if (p.dead) return
    // castDone 是蓄气结束那一步，与无蓄气的 skill 一样算技能。普攻是 -1
    const slot = a.type === 'attack' ? -1 : a.slot
    // 挥击动作从这一刻起算。守卫条件必须和上面几个 return 一致，
    // 否则没打出去的招也会挥一下手
    this.myAnim.strike(this.time.now)
    sfx.play('cast')
    const fx = {
      cls: p.cls, slot, facing: p.facing,
      x: p.x + this.offsetX, y: p.y + this.offsetY,
      tx: a.type === 'attack' ? undefined : a.tx,
      ty: a.type === 'attack' ? undefined : a.ty,
    }
    playCastEffect(this, fx)
    // **这里不留地面残留。** 见 showEvent 的 cast 分支：本地预测的 castDone
    // 会被和解吃掉，从这里留痕是时有时无的
  }

  /** 蓄气中的落点预警圈：本地看 castRemain，远端看公开的 anim */
  /**
   * 「和面前的东西打交道」。键盘的 E 与触屏的「用」**共用这一个函数** ——
   * 两处各写一遍的话手机端迟早少一个分支（采集就是后加的那一个，
   * 而它加进来的时候触屏那侧压根还没有这颗按钮）。
   *
   * 分流的顺序就是四者的排他性：采集点排在最前，因为站在一丛笋跟前按 E
   * 就该是「收」，而不是弹一个开在别处的商店页。它也是唯一一个**不开菜单**的分支。
   */
  private interactHere(): void {
    const p = this.recon.local
    const node = nearGatherNode(p.x, p.y)
    if (node) {
      this.conn.send({ t: 'gather', id: node.id })
      // 就地出声。服务端那边可能拒（还没长回来 / 背包满），那时会有一条 notice
      // —— 和手动拾取同一个取舍：按下去要有反馈，成不成另说
      sfx.play('gather')
      return
    }
    this.worldMap.close()
    this.menu.toggle(
      nearNpc(BOARD, p.x, p.y) ? 'bounty'
        : nearNpc(SMITH, p.x, p.y) ? 'craft'
          : nearWaystation(p.x, p.y) ? 'travel'
            : 'shop',
    )
  }

  /**
   * 「刚拿到一条成就」的提示。
   *
   * 成就是**纯派生**的（见 shared/achievement.ts）：服务端不知道谁什么时候
   * 拿到了哪一条，所以「刚拿到」只能由客户端自己 diff。
   *
   * 第一帧**只记不报**：那一帧算出来的是这个角色已经攒下的全部成就，
   * 全报一遍等于一进游戏就刷一屏。
   */
  private checkAchievements(): void {
    if (!this.lastSelf) return
    const p = this.recon.local
    const now = achievedIds({ level: p.level, stats: this.lastSelf.stats, visited: p.visited })
    if (this.knownAchievements === null) {
      this.knownAchievements = new Set(now)
      return
    }
    for (const id of now) {
      if (this.knownAchievements.has(id)) continue
      this.knownAchievements.add(id)
      const a = ACHIEVEMENTS.find((x) => x.id === id)
      if (a) this.notice(`成就达成 —— ${a.name}`)
      sfx.play('levelup')
    }
  }

  /**
   * 地面贴图的按需烤制与回收。
   *
   * **一帧最多烤一块**：烤一块要把整批 Graphics（底色 + 两层颗粒 + 地被物 +
   * 平铺场景）画一遍，那是几毫秒的活。一帧连烤三块会看得见一次卡顿，
   * 而外扩一屏的余量足够让它们分几帧慢慢补上。
   *
   * 回收没有这个顾虑（destroy 很便宜），所以走远的一次全清。
   */
  private streamGroundTiles(): void {
    if (this.groundTiles.length === 0) return
    const view = this.cameras.main.worldView
    // **第一帧不限量。** 一帧一块的话开局要十几帧才铺满，那十几帧里地面是
    // 一块一块补上来的，肉眼看得见。之后每帧一块就够 —— 外扩 400 给了
    // 一秒八的余量。
    // 用一个显式的 primed 标记而不是「groundRt.size > 0」：后者在第一帧
    // 烤完第一块之后就变真了，于是第一帧仍然只烤一块
    let baked = false
    for (let i = 0; i < this.groundTiles.length; i++) {
      const t = this.groundTiles[i]
      const want = tileWanted(t, view, TILE_MARGIN)
      const have = this.groundRt.get(i)
      if (want && !have) {
        if (baked) continue
        if (this.groundPrimed) baked = true
        const rt = this.add
          .renderTexture(t.x, t.y, t.w, t.h)
          .setOrigin(0, 0)
          .setDepth(-100000)
        for (const g of this.groundLayers) {
          rt.draw(g as Phaser.GameObjects.Graphics, -t.x, -t.y)
        }
        this.groundRt.set(i, rt)
      } else if (!want && have) {
        have.destroy()
        this.groundRt.delete(i)
      }
    }
    this.groundPrimed = true
  }

  /**
   * 元素招式在地上留的那一处痕。判断全在 render/scorch.ts 的 markForCast 里
   * （纯函数，逐职业逐格位有单测），这里只负责把结果塞进环形缓冲。
   */
  private dropMark(ev: { cls: ClassId; slot: number; x: number; y: number; facing: number; tx?: number; ty?: number }): void {
    const m = markForCast(ev)
    if (m) this.scorch.add(this.time.now, m.x, m.y, m.r, m.kind)
  }

  private renderTelegraphs(): void {
    const poses: CasterPose[] = []
    // 精英重击的起手圈画在同一块 Graphics 上（drawCastTelegraphs 会 clear 它，
    // 所以必须画在**它之后**）。这里先把要画的怪挑出来
    const winding = this.latestMobs.filter(
      (m) => !m.dead && m.windup > 0 && this.visible(m.x, m.y),
    )
    const me = this.recon.local
    if (!me.dead && me.castRemain > 0) {
      poses.push({
        cls: me.cls, slot: me.castSlot, facing: me.facing,
        x: me.x + this.offsetX, y: me.y + this.offsetY,
        tx: me.castTarget?.x, ty: me.castTarget?.y,
        // 只有本地玩家算得出读条进度：castRemain 是私有字段
        progress: chargeProgress(me.castRemain, castTimeOf(me.cls, me.castSlot)),
      })
    }
    // 远端玩家蓄气时拿不到落点（那是私有字段），退化成沿朝向的射程端点
    for (const net of this.latestRemotes) {
      if (net.dead || net.anim !== 'cast') continue
      // 远端拿不到 castSlot（私有字段），-1 表示不画预警圈
      // 远端也拿不到 castRemain，progress 传 null —— 退化成不带读条弧的聚气
      poses.push({
        cls: net.cls, slot: -1, x: net.x, y: net.y, facing: net.facing,
        progress: null,
      })
    }
    drawCastTelegraphs(this.fxTelegraph, poses, performance.now())
    for (const m of winding) {
      drawSlamTelegraph(
        this.fxTelegraph, m.x, m.y, SLAM_RADIUS, m.windup, SLAM_WINDUP_S,
        performance.now(),
      )
    }
  }

  /**
   * 阵法的常驻表现。它不是即抛特效——活 duration 秒，所以得每帧重画。
   * 画的就是判定用的那个圆（半径直接来自快照）。
   *
   * **两种阵法画法不同。** 箭阵是自动炮台（按 interval 打最近的一只），
   * 旋箭阵是踩上才响的绊索（触碰即眩晕、阵法立刻消失）。原来一律画成
   * 「一圈插着的箭」，于是两个机制完全不同的东西在地上长得一模一样，
   * 玩家没法从画面上分辨该不该躲。种类走快照里的 FieldNet.kind。
   */
  private renderFields(): void {
    const g = this.fxCursor
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180)
    for (const f of this.latestFields) {
      const sy = screenY(f.y)
      const trap = f.kind === 'trap'
      // 绊索那圈更淡：它是**藏着**的东西，太亮就等于替敌人标好了
      g.fillStyle(0xcfd8c4, (trap ? 0.05 : 0.09) + 0.05 * pulse)
      g.fillEllipse(f.x, sy, f.radius * 2, f.radius * 2 * Y_SCALE)
      g.lineStyle(trap ? 1.5 : 2, 0xe8e2d0, (trap ? 0.3 : 0.45) + 0.3 * pulse)
      g.strokeEllipse(f.x, sy, f.radius * 2, f.radius * 2 * Y_SCALE)

      if (trap) {
        // 绷在圈上的三根弦 + 六个桩。与落地那一下的动画（Effects.trapFieldFx）
        // 是同一套几何，所以圈收完之后画面接得上
        for (let i = 0; i < 3; i++) {
          const a = (Math.PI * i) / 3 + 0.4
          const x0 = f.x + Math.cos(a) * f.radius
          const y0 = sy + Math.sin(a) * f.radius * Y_SCALE
          const x1 = f.x - Math.cos(a) * f.radius
          const y1 = sy - Math.sin(a) * f.radius * Y_SCALE
          g.lineStyle(1.2, 0xd8cfae, 0.5 + 0.25 * pulse)
          g.lineBetween(x0, y0, x1, y1)
          g.fillStyle(0x6b5a3c, 0.9)
          g.fillCircle(x0, y0, 2.5)
          g.fillCircle(x1, y1, 2.5)
        }
        continue
      }
      // 箭阵：圈上插一排箭，读作「这儿驻了一队弓手」
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8
        const ax = f.x + Math.cos(a) * f.radius * 0.82
        const ay = sy + Math.sin(a) * f.radius * 0.82 * Y_SCALE
        g.lineStyle(2, 0x8a6a45, 0.85)
        g.lineBetween(ax, ay, ax, ay - 13)
        g.fillStyle(0xffffff, 0.8)
        g.fillTriangle(ax, ay - 17, ax - 2.5, ay - 12, ax + 2.5, ay - 12)
      }
    }
  }

  /** 选中目标的高亮环、点击落点标记、技能指示器 */
  private renderCursor(): void {
    const g = this.fxCursor
    g.clear()
    // 阵法先画，压在光标提示之下
    this.renderFields()

    const t = this.time.now / 1000
    const id = this.recon.local.targetId
    if (id) {
      const m = this.latestMobs.find((e) => e.id === id)
      if (m && !m.dead) {
        drawSelectRing(g, m.x, m.y, MOB_R * 1.2, t)
      } else if (id === this.lastSelf?.duelFoe) {
        // 切磋对手也是合法锁定目标（pickMob / targetPos / lockCandidates 三处
        // 都认它），选中环不能只认怪 —— 否则切磋时看不出自己锁的是谁。
        // 半径按玩家算，与那三处的尺子一致
        const foe = this.latestRemotes.find((e) => e.id === id)
        if (foe && !foe.dead) drawSelectRing(g, foe.x, foe.y, PLAYER_R * 1.2, t)
      }
    }

    if (this.clickMark) {
      const k = markerProgress(performance.now() - this.clickMark.at, CLICK_MARK_MS)
      if (k >= 1) this.clickMark = null
      else drawClickMarker(g, this.clickMark.x, this.clickMark.y, k)
    }

    if (this.aimingSlot >= 0) {
      const p = this.recon.local
      const spec = moveOf(p.cls, this.aimingSlot)!.spec
      if (spec.kind === 'ground_aoe') {
        // 以自己为心的范围圈：有面积，因为它就是会打到的那一片
        drawAimDisc(g, p.x, p.y, spec.range, 0xffb35c, t, true)
      } else if (spec.kind === 'arrow_field') {
        // 阵法：画放置射程圈 + 鼠标处的落点圈，两个圈都用判定值。
        // 射程圈只描边、落点圈带填充——两个同心圈叠在一起时，
        // 有面积的那个才读得出是「会打到这儿」
        const ptr = this.input.activePointer
        drawAimDisc(g, p.x, p.y, spec.range, 0xffb35c, t, false)
        const wx = ptr.worldX
        const wy = ptr.worldY / Y_SCALE
        const dx = wx - p.x
        const dy = wy - p.y
        const d = Math.hypot(dx, dy)
        const k = d > spec.range && d > 0.001 ? spec.range / d : 1
        const lx = p.x + dx * k
        const ly = p.y + dy * k
        drawAimDisc(g, lx, ly, spec.radius, 0xe8e2d0, t, true)
      } else if (spec.kind === 'line_aoe') {
        // 线形技能的指示器要跟着鼠标转，否则玩家不知道自己在往哪儿放
        const ptr = this.input.activePointer
        const wx = ptr.worldX
        const wy = ptr.worldY / Y_SCALE
        const a = Math.atan2(wy - p.y, wx - p.x)
        const ux = Math.cos(a)
        const uy = Math.sin(a)
        const hw = spec.width / 2
        const pts = [
          [p.x - uy * hw, p.y + ux * hw],
          [p.x + ux * spec.range - uy * hw, p.y + uy * spec.range + ux * hw],
          [p.x + ux * spec.range + uy * hw, p.y + uy * spec.range - ux * hw],
          [p.x + uy * hw, p.y - ux * hw],
        ].map(([bx, by]) => new Phaser.Geom.Point(bx, screenY(by)))
        g.lineStyle(2, 0xffd766, 0.6)
        g.strokePoints(pts, true)
      }
    }
  }

  /** D 键对应《QQ三国》快捷栏热键 3，用背包里第一个金创药 */
  private useMedicine(): void {
    if (!this.lastSelf) return
    const slot = this.lastSelf.inventory.findIndex((s) => s.itemId === 'jinchuangyao')
    if (slot < 0) {
      this.notice('没有金创药')
      return
    }
    this.conn.send({ t: 'useItem', slot })
  }

  /**
   * 把三层静态内容（底色 / 地被物 / 障碍与道具）**烤进一张 RenderTexture**。
   *
   * 为什么必须烤：这三层都是 create() 里画一次、之后永不变化的 Graphics，
   * 但 Phaser 每帧都会重走它们的绘制指令表。地被物那一层单独就有上万条指令
   * （4xx 个簇 × 每簇 6~16 件 + 上千个路印），实测同屏只有一个玩家、八只怪时
   * 帧率就掉到 52~56。烤成一张贴图之后每帧只剩一次贴图绘制。
   *
   * 能一起烤是因为**这三层的深度都在所有实体之下**（drawScenery 用的是
   * depthOf(0) - 1）。房子不会遮住站在它后面的角色，这是既有的取舍
   * （见 drawScenery 的注释：前后关系靠各自的地面阴影表达），烤贴图不改变它。
   *
   * 尺寸是世界宽 × 世界高 × Y_SCALE。screenY(0) === 0，所以贴图左上角就是
   * (0, 0)，和 Graphics 的坐标 1:1 对齐。
   *
   * **不是一张，是若干张。** 一张覆盖全图的贴图在地图变大之后会撞上 WebGL 的
   * `MAX_TEXTURE_SIZE`（移动 GPU 上常见 4096，老一档 2048），超限时贴图创建
   * 直接失败、地面一片漆黑，而且只在部分手机上出现。切法见 render/tiles.ts。
   * 总像素数一个不多不少，只是每帧多几次贴图绘制。
   */
  private bakeStatic(map: MapDef): void {
    const w = map.width
    const h = Math.round(map.height * Y_SCALE)
    // 有体积的场景元素（房子 / 断墙 / 竹丛 / 道具）**不进这张大贴图**：
    // 它们各自烤成一块带深度的贴图，这样站在屋子背后的角色会被屋顶遮住。
    // 见 render/Sprites.ts 的 drawScenery。
    const scenery = drawScenery(this, map)
    // 顺序即层序。颗粒**夹在底色与地被物之间**：压在底色上是为了打碎那一大片
    // 纯色，垫在地被物之下是为了不让草叶碎砖被一层灰白噪点糊住。
    // 溪水在最上：它贴地、没有高度，但要压在地被物之上（水里不长草）。
    const layers: Phaser.GameObjects.GameObject[] = [
      drawBackdrop(this, map),
      makeGrainLayer(this, w, h, 'grain-coarse', COARSE),
      makeGrainLayer(this, w, h, 'grain-fine', FINE),
      drawGroundDetail(this, map),
      scenery.flat,
    ]
    // **按需烤，不一次全烤。** 9600 × 5760 全烤出来是 220 MB 显存常驻；
    // 而任何一刻真正看得见的只有两三块。改成「进了视野外扩一屏的范围才烤、
    // 走远了就销毁」之后，常驻的块数与地图大小无关 —— 地图再翻一倍也是这几块。
    //
    // 代价是那批 Graphics 不能销毁了（后面还要拿它们烤新块），改成藏起来。
    // 它们占的是**内存**不是显存，而 Phaser 对 visible=false 的对象直接跳过渲染。
    for (const g of layers) (g as Phaser.GameObjects.Graphics).setVisible(false)
    this.groundLayers = layers
    this.groundTiles = tileGrid(w, h, MAX_BAKE_TILE)
    // 谷壁长在图外，进不了这张按图尺寸开的贴图，自己烤一张
    drawRim(this, map)
    // 界碑立在地带边界上，每块自带深度（走到碑后面会被挡住），同样不进大贴图
    drawSteles(this, map)
  }

  private renderSelf(delta: number): void {
    const p = this.recon.local
    // 纠偏偏移的线性衰减抽成纯函数（口径与原来完全一致：100ms 摊完），
    // 顺手把非有限 delta 挡在渲染之外。
    const decay = correctionDecay(
      { x: this.offsetX, y: this.offsetY }, this.offsetLeftMs, delta, SMOOTH_MS,
    )
    this.offsetX = decay.offset.x
    this.offsetY = decay.offset.y
    this.offsetLeftMs = decay.remainingMs

    const x = p.x + this.offsetX
    const y = p.y + this.offsetY
    const sy = screenY(y)
    const d = depthOf(y)

    if (p.dead) {
      this.myLabel.setText(`${this.nickname}（${p.respawn.toFixed(1)}s 后复活）`)
    } else if (this.myLabel.text !== this.nickname) {
      this.myLabel.setText(this.nickname)
    }
    // 几何画在**局部坐标**、Graphics 自己定位。这样才能整体 setScale ——
    // 死亡塌陷、受击挤压这类动作都要缩放，而缩放是绕 Graphics 自己的原点做的，
    // 几何用绝对坐标的话会绕世界原点缩放，整个人会飞到地图角上去。
    this.myDetail.setPosition(x, sy).setDepth(d)
    // 朝向按最大角速度逼近快照值：每 tick 直接换 facing 会让角色瞬间跳转。
    // 首帧直接对齐，避免从 0 一路转到真实朝向。
    if (!Number.isFinite(this.myRenderFacing)) this.myRenderFacing = p.facing
    const turnDt = Number.isFinite(delta) && delta > 0 ? delta : 0
    this.myRenderFacing = angleApproach(
      this.myRenderFacing, p.facing, (TURN_RATE * turnDt) / 1000,
    )
    const facing = this.myRenderFacing
    // 塌陷从「第一次看到 dead 的那一帧」起算；复活后清零，下次死亡重新计时
    if (p.dead) {
      if (this.myDeadSince <= 0) this.myDeadSince = this.time.now
    } else this.myDeadSince = 0
    const a = this.myAnim.sample(this.time.now, delta, p.anim)
    if (a.footfall) {
      playFootDust(this, x, y)
      this.tracks.add(this.time.now, x, y, facing, a.foot)
    }
    drawPlayer(this.myDetail, p.cls, {
      sx: 0, sy: 0, facing, anim: p.anim, dead: p.dead,
      t: a.t, run: a.run, swing: a.swing, swingPhase: a.swingPhase,
      deadT: this.myDeadSince > 0 ? this.time.now - this.myDeadSince : 0,
      charge: a.charge,
      flash: flashAmount(this.myFlashUntil, this.time.now),
    })
    // 血条与名字都挂在人形头顶之上。写死 PLAYER_H 会糊在脸上，见 FIGURE_TOP
    this.myLabel.setPosition(x, sy + FIGURE_TOP - 20).setDepth(d + 1)
    this.myBar.setDepth(d + 1)
    drawHpBar(this.myBar, x, sy + FIGURE_TOP - 8, p.hp / p.maxHp, delta)
    // 状态图标画在血条**上方**。本地用 recon.local.statuses：它每子步都在
    // 递减 remain，所以倒计时是流畅的（伤害仍然只走快照）
    this.myStatusG.setDepth(d + 1)
    for (const t of this.myStatusTexts) t.setDepth(d + 1)
    drawStatusIcons(
      this.myStatusG, this.myStatusTexts,
      x, sy + FIGURE_TOP - 8, iconRow(p.statuses),
    )
    // 身上那一层。头顶那一个字告诉你「中了什么」，但混战里没人会把视线
    // 从战场挪到血条上方 11px 的一行去读它
    drawStatusAura(this.fxAura, x, y, p.statuses, this.time.now)
    // 锁敌构图：目标快出视口时把镜头往它那边偏一点，两者都留在画面里。
    // 作为独立参数传给 cameraStep（在死区之后叠加）——混进视觉位置会被死区吞掉。
    let frameOffset = { x: 0, y: 0 }
    const tp = this.targetPos()
    if (tp) {
      const cam0 = this.cameras.main
      const z = Number.isFinite(cam0.zoom) && cam0.zoom > 0 ? cam0.zoom : 1
      const w = Number.isFinite(cam0.width) ? cam0.width : 0
      const h = Number.isFinite(cam0.height) ? cam0.height : 0
      frameOffset = lockFramingOffset(
        tp.x - p.x, screenY(tp.y) - screenY(p.y), w / (2 * z), h / (2 * z),
      )
    }
    // 整条跟随管线抽在纯函数 cameraStep 里（测速→前瞻→死区→阻尼→钳制）。
    // 逻辑中心自己存，不从 cam.scroll 读——震屏会改 scroll，读回来会把抖动
    // 反馈进阻尼。首次进场 / 重连 / 瞬移由 ready=false 直接吸附。
    const next = cameraStep(
      {
        camX: this.camX, camY: this.camY,
        lookX: this.lookX, lookY: this.lookY,
        lastVelX: this.lastVelX, lastVelY: this.lastVelY,
        ready: this.camReady,
      },
      p.x, screenY(p.y), x, sy, delta, this.rigConfig(), frameOffset,
    )
    this.camX = next.camX
    this.camY = next.camY
    this.lookX = next.lookX
    this.lookY = next.lookY
    this.lastVelX = next.lastVelX
    this.lastVelY = next.lastVelY
    this.camReady = next.ready
    this.cameras.main.centerOn(this.camX, this.camY)
  }

  /** 统一的震屏入口：连击时按间隔衰减，避免每一下都从满强度重启 */
  private applyShake(durationMs: number, intensity: number): void {
    const now = this.time.now
    const scaled = shakeOverlap(now, this.lastShakeAt, intensity)
    if (scaled > 0) this.cameras.main.shake(durationMs, scaled)
    this.lastShakeAt = now
  }

  /** 把常量与场景边界拼成一条跟随配置，交给纯函数 cameraStep */
  private rigConfig(): RigConfig {
    const cam = this.cameras.main
    return {
      followLambda: CAM_FOLLOW_LAMBDA,
      deadzoneX: CAM_DEADZONE_X, deadzoneY: CAM_DEADZONE_Y,
      lookMax: CAM_LOOKAHEAD_MAX, lookRef: CAM_LOOKAHEAD_REF_SPEED,
      lookLambda: CAM_LOOKAHEAD_LAMBDA,
      bounds: this.camBounds,
      view: {
        width: Number.isFinite(cam.width) ? cam.width : 0,
        height: Number.isFinite(cam.height) ? cam.height : 0,
        zoom: Number.isFinite(cam.zoom) && cam.zoom > 0 ? cam.zoom : 1,
      },
    }
  }

  private renderRemotes(): void {
    const seen = new Set<string>()

    for (const net of this.latestRemotes) {
      seen.add(net.id)
      let view = this.remotes.get(net.id)
      if (!view) {
        view = {
          body: null,   // 玩家整个人形画在 detail 里
          detail: this.add.graphics(),
          label: makeLabel(this, net.nickname, 'player'),
          bar: makeHpBar(this, PLAYER_W),
          statusG: this.add.graphics(),
          statusTexts: makeStatusTexts(this),
          tint: CLASSES[net.cls].tint,
          flashUntil: this.pendingFlash.consume(net.id, this.time.now),
          deadSince: 0,
          anim: new ActorAnim(net.id),
          facing: net.facing,
        }
        this.remotes.set(net.id, view)
      }
      // 远端朝向走最短弧平滑：快照 100ms 才来一帧，骤然换向时直接画
      // net.facing 会让整个人抽一下。帧间隔先守门（切后台巨跳不喂给平滑）。
      const turnK = Math.min(1, Math.min(this.game.loop.delta, 50) / TURN_SMOOTH_MS)
      view.facing = lerpAngle(view.facing, net.facing, turnK)
      const sy = screenY(net.y)
      const d = depthOf(net.y)
      view.detail.setPosition(net.x, sy).setDepth(d)
      if (net.dead) {
        if (view.deadSince <= 0) view.deadSince = this.time.now
      } else view.deadSince = 0
      const a = view.anim.sample(this.time.now, this.game.loop.delta, net.anim)
      if (a.footfall) {
        playFootDust(this, net.x, net.y)
        this.tracks.add(this.time.now, net.x, net.y, view.facing, a.foot)
      }
      drawPlayer(view.detail, net.cls, {
        sx: 0, sy: 0, facing: view.facing, anim: net.anim, dead: net.dead,
        t: a.t, run: a.run, swing: a.swing, swingPhase: a.swingPhase,
        deadT: view.deadSince > 0 ? this.time.now - view.deadSince : 0,
        charge: a.charge,
        flash: flashAmount(view.flashUntil, this.time.now),
      })
      view.label.setPosition(net.x, sy + FIGURE_TOP - 20).setDepth(d + 1)
      view.bar.setDepth(d + 1)
      drawHpBar(view.bar, net.x, sy + FIGURE_TOP - 8, net.hp / net.maxHp, this.game.loop.delta)
      view.statusG.setDepth(d + 1)
      for (const t of view.statusTexts) t.setDepth(d + 1)
      drawStatusIcons(
        view.statusG, view.statusTexts,
        net.x, sy + FIGURE_TOP - 8, iconRow(net.statuses),
      )
      drawStatusAura(this.fxAura, net.x, net.y, net.statuses, this.time.now)
    }

    for (const [id, view] of this.remotes) {
      if (seen.has(id)) continue
      view.body?.destroy()
      view.detail.destroy()
      view.label.destroy()
      view.bar.destroy()
      destroyStatusIcons(view.statusG, view.statusTexts)
      this.remotes.delete(id)
    }
  }

  private renderMobs(): void {
    const seen = new Set<string>()

    for (const net of this.latestMobs) {
      if (net.dead) continue
      seen.add(net.id)
      const cfg = mobConfigOf(net.type)
      let view = this.mobViews.get(net.id)
      if (!view) {
        view = {
          body: null,   // 整只怪画在 detail 里，身体不再是一个色块矩形
          detail: this.add.graphics(),
          // 精英加前缀 + 血条画宽一档。**光靠体型放大读不出来**：
          // 屏幕上没有第二只同种怪并排比对时，大 30% 看不出来
          label: makeLabel(this, net.elite ? `精英 · ${cfg.name}` : cfg.name),
          bar: makeHpBar(this, net.elite ? cfg.rw * ELITE_SCALE : cfg.rw),
          statusG: this.add.graphics(),
          statusTexts: makeStatusTexts(this),
          tint: cfg.tint,
          flashUntil: this.pendingFlash.consume(net.id, this.time.now),
          deadSince: 0,
          anim: new ActorAnim(net.id),
          facing: net.facing,
        }
        this.mobViews.set(net.id, view)
      }
      // 怪同样抹平朝向（与远端玩家同一套，见上面的说明）
      const turnK = Math.min(1, Math.min(this.game.loop.delta, 50) / TURN_SMOOTH_MS)
      view.facing = lerpAngle(view.facing, net.facing, turnK)
      const sy = screenY(net.y)
      const d = depthOf(net.y)
      // 精英整只放大。缩放绕 Graphics 自身原点，所以几何仍然画在 (0,0)
      view.detail.setPosition(net.x, sy).setDepth(d)
        .setScale(net.elite ? ELITE_SCALE : 1)
      // 动作只在一处选：死亡 > 起手 > 出招 > 跑 > 待机。
      // anim 与 windup 是两条字段，分头判断会画出「圈在收、怪还在跑」
      const action = mobActionOf(net)
      // 出招保持一小段：快照频率低于模拟时，单帧 attack 会被整个漏掉
      const held = attackHoldOf(
        action, view.prevAction ?? 'idle', this.time.now, view.attackUntil ?? 0,
      )
      view.prevAction = action
      view.attackUntil = held.until
      if (held.strike) view.anim.strike(this.time.now)
      const shown = held.action
      const ma = view.anim.sample(this.time.now, this.game.loop.delta, shown)
      // 落脚扬尘：ActorAnim 早就算了 footfall，怪此前没接。屏幕外不生成 tween
      const dust = mobFootDustOf(shown, ma.footfall, net.elite, cfg.rw * 0.25)
      if (dust.emit && this.visible(net.x, net.y)) {
        for (const dx of dust.offsets) playFootDust(this, net.x + dx, net.y)
      }
      // 快照的 facing 会在跨 ±π 时跳变；走最短弧插值，怪不会瞬间掉头
      view.facing = lerpAngleMob(
        view.facing ?? net.facing, net.facing, this.game.loop.delta, FACING_RATE,
      )
      // 起手时身体也跟着憋劲：地上圈在收、怪自己下蹲发抖，威胁才读得出来
      const cp = chargePoseOf(net.windup, SLAM_WINDUP_S, this.time.now)
      drawMob(view.detail, cfg.shape, cfg.tint, {
        sx: 0, sy: 0, facing: view.facing, anim: shown, dead: net.dead,
        t: ma.t, run: ma.run, swing: ma.swing, seed: ma.seed,
        flash: flashAmount(view.flashUntil, this.time.now),
        crouch: cp.crouch, tremor: cp.tremor,
      })
      // 蛇矮、貂长、猴高，名字与血条得跟各自的**视觉**高度走。
      // 不能用 cfg.rh —— 那是碰撞盒的渲染尺寸，和「头顶在哪」没有固定关系
      const top = sy - MOB_TOP[cfg.shape] * (net.elite ? ELITE_SCALE : 1) - 10
      view.label.setPosition(net.x, top - 4).setDepth(d + 1)
      view.bar.setDepth(d + 1)
      drawHpBar(view.bar, net.x, top, net.hp / net.maxHp, this.game.loop.delta)
      view.statusG.setDepth(d + 1)
      for (const t of view.statusTexts) t.setDepth(d + 1)
      drawStatusIcons(view.statusG, view.statusTexts, net.x, top, iconRow(net.statuses))
      drawStatusAura(this.fxAura, net.x, net.y, net.statuses, this.time.now)
      // 精英的光环。**站着不动时也该认得出「这只不好惹」** —— 大一圈加两个字
      // 在混战里读不出来。seed 按 id 哈希，一屏精英不会像在合唱
      if (net.elite) {
        drawEliteAura(this.fxAura, net.x, net.y, this.time.now, hashId(net.id))
      }
    }

    for (const [id, view] of this.mobViews) {
      if (seen.has(id)) continue
      view.body?.destroy()
      view.detail.destroy()
      view.label.destroy()
      view.bar.destroy()
      destroyStatusIcons(view.statusG, view.statusTexts)
      this.mobViews.delete(id)
    }
  }

  /** C 键：捡起拾取范围内最近的一件掉落物（键位照搬原作） */
  private tryPickup(): void {
    const p = this.recon.local
    let best: DropNet | null = null
    let bestD = PICKUP_RANGE
    for (const d of this.latestDrops) {
      const dist = Math.hypot(d.x - p.x, d.y - p.y)
      if (dist > bestD) continue
      bestD = dist
      best = d
    }
    if (best) {
      this.conn.send({ t: 'pickup', dropId: best.id })
      // 不等服务端回执就响。捡东西是本地就能判到的动作，等半个 RTT
      // 会让「按 C」和「叮」之间有一段空档，手感上读作没反应
      sfx.play(best.itemId === 'wuzhu' ? 'coin' : 'pickup')
    }
  }

  private renderDrops(): void {
    const seen = new Set<string>()
    for (const d of this.latestDrops) {
      seen.add(d.id)
      let view = this.dropViews.get(d.id)
      if (!view) {
        const icon = this.add.graphics()
        // 垫一块半透明底板。掉落物常常就在自己脚下，名字背后不是草地
        // 就是别人的名字或血条，纯文字在这些底上都读不清
        const label = this.add
          .text(0, 0, d.itemId === 'wuzhu' ? `五铢 ×${d.count}` : itemName(d.itemId),
            {
              fontSize: '11px', color: '#cbd3e6',
              backgroundColor: 'rgba(12,15,22,0.72)', padding: { x: 3, y: 1 },
            })
          .setOrigin(0.5, 1)
        view = { icon, label }
        this.dropViews.set(d.id, view)
      }
      const sy = screenY(d.y)
      const depth = depthOf(d.y)
      // 上下浮动。相位按 dropId 的哈希错开，否则满地掉落物会同步起伏
      // 像一片呼吸的地板。图标的阴影不跟着浮，见 drawDropIcon
      const ph = hashPhase(d.id)
      const bob = 1.6 + Math.sin(this.time.now / 380 + ph) * 1.6
      view.icon.setDepth(depth)
      drawDropIcon(view.icon, d.itemId, d.x, sy, bob)
      // y 交给 stackLabels 定。一只怪的整张掉落表坐标完全相同，
      // 直接按 sy - 18 摆会把 6 行字压成一条白杠
      view.label.setPosition(d.x, sy - 18).setDepth(depth + 1)
    }

    const stacked = stackLabels(
      this.latestDrops.map((d) => {
        const view = this.dropViews.get(d.id)!
        return { key: d.id, x: d.x, y: screenY(d.y) - 18, w: view.label.width }
      }),
    )
    for (const [id, y] of stacked) this.dropViews.get(id)!.label.setY(y)

    for (const [id, view] of this.dropViews) {
      if (seen.has(id)) continue
      view.icon.destroy()
      view.label.destroy()
      this.dropViews.delete(id)
    }
  }

  private showBubble(playerId: string, text: string): void {
    const old = this.bubbles.get(playerId)
    if (old) {
      old.text.destroy()
      old.tail.destroy()
    }
    // 用 Phaser Text 渲染，文本不经过任何 HTML 插入路径
    const t = this.add
      .text(0, 0, text, {
        fontSize: '13px', color: '#101218',
        backgroundColor: '#e9edf6', padding: { x: 8, y: 5 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1000001)
    // 尖角。**一块没有尖角的白框只是「屏幕上的一段字」**，加了尖角才读作
    // 「这句话是这个人说的」——一屏几个人同时说话时这一笔是必需的
    const tail = this.add.graphics().setDepth(1000000)
    const born = performance.now()
    this.bubbles.set(playerId, { text: t, tail, born, until: born + 5000 })
  }

  private renderBubbles(): void {
    const now = performance.now()
    const posOf = (id: string): { x: number; y: number } | null => {
      if (id === this.myId) {
        const p = this.recon.local
        return { x: p.x, y: screenY(p.y) - PLAYER_H - 28 }
      }
      const r = this.latestRemotes.find((e) => e.id === id)
      return r ? { x: r.x, y: screenY(r.y) - PLAYER_H - 28 } : null
    }

    for (const [id, b] of this.bubbles) {
      const pos = posOf(id)
      if (now > b.until || !pos) {
        b.text.destroy()
        b.tail.destroy()
        this.bubbles.delete(id)
        continue
      }
      // 入场从下方淡入、退场向上淡出，纯数据见 ui/slideMotion.ts
      const m = bubbleMotion(now - b.born, b.until - b.born)
      b.text.setAlpha(m.alpha)
      b.text.setPosition(pos.x, pos.y + m.offsetY)
      b.tail.setAlpha(m.alpha)
      // 尖角每帧重画：气泡跟着人走，尖角要跟着气泡
      b.tail.clear()
      b.tail.fillStyle(0xe9edf6, 1)
      const ty = pos.y + m.offsetY
      b.tail.fillTriangle(pos.x - 5, ty - 1, pos.x + 5, ty - 1, pos.x, ty + 6)
    }
  }

  private renderProjectiles(): void {
    const seen = new Set<string>()
    this.fxFrame++
    for (const pr of this.latestProjectiles) {
      seen.add(pr.id)
      const sy = screenY(pr.y, PLAYER_H * 0.5)
      let view = this.projViews.get(pr.id)
      if (!view) {
        view = {
          glow: this.add.circle(pr.x, sy, 14, projColor(pr.kind), projGlow(pr.kind)),
          body: this.add.graphics(),
          kind: pr.kind,
          lastX: pr.x, lastY: pr.y,
          angle: 0,
        }
        this.projViews.set(pr.id, view)
      }
      const d = depthOf(pr.y) + 2
      // 朝向按位移推。位移太小（刚生成那一帧）就沿用上一帧的角度，
      // 不然弹丸会在出生时抖一下
      const dx = pr.x - view.lastX
      const dy = (pr.y - view.lastY) * Y_SCALE
      if (Math.hypot(dx, dy) > 0.5) view.angle = Math.atan2(dy, dx)
      view.lastX = pr.x
      view.lastY = pr.y
      view.body.setPosition(pr.x, sy).setDepth(d).setRotation(view.angle)
      drawProjectile(view.body, pr.kind, this.time.now / 1000)
      view.glow.setPosition(pr.x, sy).setDepth(d - 1)
      view.glow.setScale(0.9 + 0.15 * Math.sin(this.fxFrame * 0.4))
      // 隔帧留一颗残影就够看出轨迹，每帧留会糊成一条实线
      if (this.fxFrame % 2 === 0) spawnProjectileTrail(this, pr.x, pr.y, pr.kind)
    }
    for (const [id, view] of this.projViews) {
      if (seen.has(id)) continue
      // core.y 是屏幕坐标，playProjectileBurst 要世界坐标，反算回去
      playProjectileBurst(this, view.lastX, view.lastY, view.kind)
      // 元素弹丸在**爆点**留一处痕。留在出手的人脚下是错的 ——
      // 而客户端在出招那一刻还不知道会打到哪，只有弹丸消失的这一刻知道。
      // 半径给一个小的固定值：弹丸的判定半径只有 9~12，痕比那还小就看不见了
      const mk = markOfProj(view.kind)
      if (mk) this.scorch.add(this.time.now, view.lastX, view.lastY, 26, mk)
      view.body.destroy()
      view.glow.destroy()
      this.projViews.delete(id)
    }
  }
}
