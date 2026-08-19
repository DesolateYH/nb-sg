# QQ三国风格横版 2D 联机 Demo 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 做出一个浏览器里能多人联机的《QQ三国》风格横版 2D 动作 demo：同图跑动跳跃、4 个职业各带普攻与技能、打怪掉落秘籍解锁技能、经验升级、聊天冒泡、背包与存档。

**Architecture:** 单个 Node 进程同时托管静态页面、WebSocket 与 20Hz 权威游戏循环。移动/碰撞/技能判定全部实现在 `shared/` 下的纯函数里，服务器与浏览器调用同一份代码；客户端对自己的角色做预测与和解，对其他实体做 100ms 延迟插值。存档落 SQLite 单表。

**Tech Stack:** TypeScript (ESM) · Node 20 · `ws` · `express` · `better-sqlite3` · Phaser 3 · Vite · Vitest · `tsx`

**Spec:** `docs/superpowers/specs/2026-08-19-qq-sanguo-2d-demo-design.md`

## Global Constraints

这一节的每条约束对**所有任务**生效。

- **Node 20+，`"type": "module"`（ESM）**。所有 import 不写扩展名，由 `tsx` / Vite / Vitest 解析。
- **`shared/` 下的任何文件不得 import Node API（`fs`/`http`/`crypto`…）或 DOM API**。它同时跑在服务器和浏览器里。违反这条会在浏览器端直接崩。
- **`shared/sim.ts` 与 `shared/combat.ts` 必须是纯函数**：不得调用 `Math.random()`、`Date.now()`。随机（掉落）只在 `server/` 里做。客户端要重放这些函数，任何不确定性都会让预测和解产生抖动。
- **所有定时器字段单位是秒（float）**，由 `dt` 递减。不用 tick 数——服务器按 `dt=1/60` 子步进，客户端按 `dt=1/60` 固定步进，秒是两边唯一一致的单位。
- **单 `package.json`，不用 npm workspaces**。Spec 的文件结构注释里写了 workspaces，demo 规模下它只增加配置负担不带来收益，此处有意简化。
- **SQLite 一律用 `better-sqlite3` 的 prepared statement**，禁止字符串拼接 SQL。
- **所有客户端来的数据视为不可信**：`server/net.ts` 里集中校验，校验不过的消息丢弃或断连，不进入游戏逻辑。
- **聊天文本只经 Phaser `Text` 对象渲染**，不得走 `innerHTML` / `insertAdjacentHTML` 等任何 HTML 注入路径。
- **依赖用 `npm install <pkg>` 安装**，不要手写版本号进 `package.json`。
- **命名固定**：职业 id `jianshi`(剑侍) / `haojie`(豪杰) / `yinyangshi`(阴阳士) / `xianshushi`(仙术士)；怪 id `zhuyeqing`(竹叶青) / `xiaomihou`(小猕猴) / `hongdiao`(红貂)。
- **每个任务结束必须 commit**。

## 文件结构

| 文件 | 职责 |
|---|---|
| `shared/constants.ts` | 全局数值常量，唯一出处 |
| `shared/types.ts` | 所有实体与状态的类型定义 |
| `shared/map.ts` | 巴郡东郊地图定义与平台 AABB |
| `shared/classes.ts` | 4 个职业的配置表与技能规格 |
| `shared/mobs.ts` | 3 种怪的配置、掉落表、刷新点 |
| `shared/items.ts` | 物品定义与显示名 |
| `shared/sim.ts` | `stepPlayer` / `stepMob` / `stepProjectile` 纯函数 |
| `shared/combat.ts` | AABB/圆形相交、命中盒生成 |
| `shared/protocol.ts` | 收发消息类型 + 客户端消息校验 |
| `server/index.ts` | express 静态托管 + WS 服务器启动 |
| `server/net.ts` | 连接生命周期、消息解析、限流 |
| `server/room.ts` | 房间状态容器与实体增删 |
| `server/loop.ts` | 20Hz tick：输入→AI→判定→广播 |
| `server/combatResolve.ts` | 服务端命中结算、伤害、死亡、掉落、经验 |
| `server/spawner.ts` | 怪物刷新与掉落生成 |
| `server/persistence.ts` | SQLite 读写 |
| `client/main.ts` | Phaser 启动 |
| `client/scenes/BootScene.ts` | 昵称/职业选择 |
| `client/scenes/GameScene.ts` | 主场景与渲染循环 |
| `client/net/Connection.ts` | WS 连接与重连 |
| `client/net/Reconciler.ts` | 本地预测与和解 |
| `client/net/Interpolator.ts` | 远端实体延迟插值 |
| `client/input/Keys.ts` | 键位映射与采样 |
| `client/ui/Hud.ts` | 血条/等级/经验/CD |
| `client/ui/ChatBox.ts` | 聊天输入与头顶冒泡 |
| `client/ui/Inventory.ts` | 8 格背包面板 |
| `client/render/Sprites.ts` | 贴图与动画注册（渲染层唯一接缝） |

---

### Task 1: 项目骨架与共享常量

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `.gitignore`
- Create: `shared/constants.ts`, `shared/types.ts`
- Test: `tests/constants.test.ts`

**Interfaces:**
- Consumes: 无
- Produces: `shared/constants.ts` 的全部常量导出；`shared/types.ts` 的 `ClassId`、`MobType`、`ItemId`、`Facing`、`AnimName`、`Input`、`InventorySlot`、`PlayerState`、`MobState`、`DropState`、`ProjectileState`

- [ ] **Step 1: 初始化项目并安装依赖**

```bash
cd /Users/ws.qiu/orca/projects/nb-sg
npm init -y
npm pkg set type=module private=true
npm install ws express better-sqlite3 phaser
npm install -D typescript tsx vite vitest @types/node @types/ws @types/express @types/better-sqlite3
```

- [ ] **Step 2: 写配置文件**

`tsconfig.json`：

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM"],
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["shared", "server", "client", "tests", "*.config.ts"]
}
```

`vite.config.ts`：

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  root: 'client',
  build: { outDir: '../dist/client', emptyOutDir: true },
  server: { port: 5173 },
})
```

`vitest.config.ts`：

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
```

`.gitignore`：

```
node_modules/
dist/
*.db
*.db-journal
.DS_Store
```

- [ ] **Step 3: 写 npm scripts**

```bash
npm pkg set scripts.dev:server="tsx watch server/index.ts"
npm pkg set scripts.dev:client="vite"
npm pkg set scripts.build="vite build"
npm pkg set scripts.start="tsx server/index.ts"
npm pkg set scripts.test="vitest run"
npm pkg set scripts.typecheck="tsc --noEmit"
```

- [ ] **Step 4: 写失败的测试**

`tests/constants.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { TICK_RATE, TICK_DT, SIM_DT, GRAVITY, JUMP_VELOCITY, PLAYER_W, PLAYER_H } from '../shared/constants'

describe('constants', () => {
  it('tick 率与 tick 间隔互为倒数', () => {
    expect(TICK_RATE).toBe(20)
    expect(TICK_DT).toBeCloseTo(1 / TICK_RATE, 10)
  })

  it('一个 server tick 正好等于 3 个 sim 子步', () => {
    expect(SIM_DT * 3).toBeCloseTo(TICK_DT, 10)
  })

  it('重力向下为正，跳跃初速向上为负', () => {
    expect(GRAVITY).toBeGreaterThan(0)
    expect(JUMP_VELOCITY).toBeLessThan(0)
  })

  it('玩家碰撞盒是 32x48', () => {
    expect(PLAYER_W).toBe(32)
    expect(PLAYER_H).toBe(48)
  })
})
```

- [ ] **Step 5: 运行测试确认失败**

Run: `npm test`
Expected: FAIL —— `Failed to resolve import "../shared/constants"`

- [ ] **Step 6: 写 `shared/constants.ts`**

```ts
// 时间与步进
export const TICK_RATE = 20            // 服务器权威循环频率 Hz
export const TICK_DT = 1 / TICK_RATE   // 0.05s
export const SIM_DT = 1 / 60           // 模拟子步长，服务器每 tick 跑 3 步，客户端按此固定步进
export const SUBSTEPS_PER_TICK = 3
export const INPUT_SEND_MS = 50        // 客户端输入打包发送间隔
export const INTERP_DELAY_MS = 100     // 远端实体渲染延迟

// 物理
export const GRAVITY = 1600            // px/s^2，向下为正
export const JUMP_VELOCITY = -520      // px/s，向上为负
export const PLAYER_W = 32
export const PLAYER_H = 48
export const MOB_W = 36
export const MOB_H = 36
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
```

- [ ] **Step 7: 写 `shared/types.ts`**

```ts
export type ClassId = 'jianshi' | 'haojie' | 'yinyangshi' | 'xianshushi'
export type MobType = 'zhuyeqing' | 'xiaomihou' | 'hongdiao'
export type Facing = 1 | -1
export type AnimName = 'idle' | 'run' | 'jump' | 'attack' | 'cast' | 'dead'
export type ProjKind = 'chiyanxi' | 'hanbingci'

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
```

- [ ] **Step 8: 运行测试确认通过**

Run: `npm test`
Expected: PASS，4 个测试全绿

- [ ] **Step 9: 类型检查**

Run: `npm run typecheck`
Expected: 无输出（无错误）

- [ ] **Step 10: 提交**

```bash
git add -A
git commit -m "feat: 项目骨架、共享常量与类型定义"
```

---

### Task 2: 地图与玩家物理

**Files:**
- Create: `shared/map.ts`, `shared/sim.ts`
- Test: `tests/sim.player.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `shared/constants.ts`、`shared/types.ts`
- Produces:
  - `shared/map.ts`：`interface Platform { x, y, w, h }`、`interface MapDef { id, name, width, height, spawnX, spawnY, platforms }`、`export const BAJUN_EAST: MapDef`
  - `shared/sim.ts`：`export function stepPlayer(p: PlayerState, input: Input, dt: number, map: MapDef, moveSpeed: number, attackCdMax: number, skillCdMax: number, castTime: number): SimAction[]`、`export function clonePlayer(p: PlayerState): PlayerState`

> 注：`stepPlayer` 的职业参数用裸数值传入而不是传 `ClassConfig`，是为了让 Task 2 不依赖 Task 10 的职业表。Task 10 会在调用点补上从职业表取值。

- [ ] **Step 1: 写失败的测试**

`tests/sim.player.test.ts`：

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, clonePlayer } from '../shared/sim'
import { SIM_DT, JUMP_VELOCITY, PLAYER_H } from '../shared/constants'
import type { PlayerState, Input } from '../shared/types'

const SPEED = 220
const NO_INPUT: Input = { seq: 0, left: false, right: false, jump: false, attack: false, skill: false }

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: 100, y: 100, vx: 0, vy: 0, facing: 1, onGround: false,
    hp: 120, maxHp: 120, atk: 12, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function step(p: PlayerState, input: Partial<Input> = {}, times = 1) {
  const full: Input = { ...NO_INPUT, ...input }
  const out = []
  for (let i = 0; i < times; i++) out.push(...stepPlayer(p, full, SIM_DT, BAJUN_EAST, SPEED, 0.35, 6, 0))
  return out
}

describe('地图', () => {
  it('巴郡东郊宽 3000，出生点在地面之上', () => {
    expect(BAJUN_EAST.id).toBe('bajun_east')
    expect(BAJUN_EAST.width).toBe(3000)
    expect(BAJUN_EAST.platforms.length).toBeGreaterThan(0)
  })
})

describe('stepPlayer 移动', () => {
  let p: PlayerState
  beforeEach(() => { p = mkPlayer() })

  it('按右键向右移动并朝右', () => {
    const x0 = p.x
    step(p, { right: true }, 6)
    expect(p.x).toBeGreaterThan(x0)
    expect(p.facing).toBe(1)
  })

  it('按左键向左移动并朝左', () => {
    const x0 = p.x
    step(p, { left: true }, 6)
    expect(p.x).toBeLessThan(x0)
    expect(p.facing).toBe(-1)
  })

  it('左右同按时不移动', () => {
    const x0 = p.x
    step(p, { left: true, right: true }, 6)
    expect(p.x).toBeCloseTo(x0, 5)
  })

  it('减速状态下速度减半', () => {
    const fast = mkPlayer()
    const slow = mkPlayer({ slow: 1 })
    step(fast, { right: true }, 1)
    step(slow, { right: true }, 1)
    expect(slow.x - 100).toBeCloseTo((fast.x - 100) * 0.5, 5)
  })

  it('昏迷状态下忽略输入', () => {
    p.stun = 1
    const x0 = p.x
    step(p, { right: true }, 6)
    expect(p.x).toBeCloseTo(x0, 5)
  })

  it('定时器按 dt 递减且不会变负', () => {
    p.stun = SIM_DT * 1.5
    step(p, {}, 3)
    expect(p.stun).toBe(0)
  })
})

describe('stepPlayer 重力与平台', () => {
  it('下落时最终停在平台上并置 onGround', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    expect(p.onGround).toBe(true)
    expect(p.vy).toBe(0)
  })

  it('落地后按跳跃键获得向上初速', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    step(p, { jump: true })
    expect(p.vy).toBeLessThan(0)
    expect(p.vy).toBeCloseTo(JUMP_VELOCITY + 1600 * SIM_DT, 5)
    expect(p.onGround).toBe(false)
  })

  it('空中再按跳跃无效（不能二段跳）', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    step(p, { jump: true })
    const vyAfterJump = p.vy
    step(p, { jump: true })
    expect(p.vy).toBeGreaterThan(vyAfterJump)
  })

  it('跳起后会落回地面', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    const groundY = p.y
    step(p, { jump: true })
    for (let i = 0; i < 120; i++) step(p, {})
    expect(p.onGround).toBe(true)
    expect(p.y).toBeCloseTo(groundY, 1)
  })
})

describe('stepPlayer 边界', () => {
  it('不会走出地图左边界', () => {
    const p = mkPlayer({ x: 5, y: 0 })
    for (let i = 0; i < 240; i++) step(p, { left: true })
    expect(p.x).toBeGreaterThanOrEqual(0)
  })

  it('不会走出地图右边界', () => {
    const p = mkPlayer({ x: BAJUN_EAST.width - 5, y: 0 })
    for (let i = 0; i < 240; i++) step(p, { right: true })
    expect(p.x + 32).toBeLessThanOrEqual(BAJUN_EAST.width)
  })
})

describe('stepPlayer 动作', () => {
  it('攻击键在 CD 为 0 时产生 attack 动作并进入 CD', () => {
    const p = mkPlayer()
    const acts = step(p, { attack: true })
    expect(acts).toEqual([{ type: 'attack' }])
    expect(p.attackCd).toBeGreaterThan(0)
  })

  it('CD 未走完时再按攻击不产生动作', () => {
    const p = mkPlayer()
    step(p, { attack: true })
    const acts = step(p, { attack: true })
    expect(acts).toEqual([])
  })

  it('未学会技能时按技能键无效', () => {
    const p = mkPlayer({ hasSkill: false })
    expect(step(p, { skill: true })).toEqual([])
  })

  it('学会技能后按技能键产生 skill 动作', () => {
    const p = mkPlayer({ hasSkill: true })
    expect(step(p, { skill: true })).toEqual([{ type: 'skill' }])
    expect(p.skillCd).toBeGreaterThan(0)
  })

  it('死亡时不响应任何输入', () => {
    const p = mkPlayer({ dead: true, respawn: 3 })
    const x0 = p.x
    expect(step(p, { right: true, attack: true }, 6)).toEqual([])
    expect(p.x).toBe(x0)
    expect(p.respawn).toBeLessThan(3)
  })
})

describe('clonePlayer', () => {
  it('深拷贝背包，改副本不影响原件', () => {
    const p = mkPlayer({ inventory: [{ itemId: 'wuzhu', count: 5 }] })
    const c = clonePlayer(p)
    c.inventory[0].count = 99
    expect(p.inventory[0].count).toBe(5)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/sim.player.test.ts`
Expected: FAIL —— `Failed to resolve import "../shared/map"`

- [ ] **Step 3: 写 `shared/map.ts`**

```ts
import { VIEW_H } from './constants'

export interface Platform {
  x: number
  y: number
  w: number
  h: number
}

export interface MapDef {
  id: string
  name: string
  width: number
  height: number
  spawnX: number
  spawnY: number
  platforms: Platform[]
}

const GROUND_Y = VIEW_H - 80

/**
 * 巴郡东郊 —— 《QQ三国》蜀国初级区，1~3 级新手练级地图。
 * 平台是手写的实心 AABB，不引入 Tiled。
 */
export const BAJUN_EAST: MapDef = {
  id: 'bajun_east',
  name: '巴郡东郊',
  width: 3000,
  height: VIEW_H,
  spawnX: 120,
  spawnY: GROUND_Y - 120,
  platforms: [
    // 主地面，贯穿全图
    { x: 0, y: GROUND_Y, w: 3000, h: 80 },
    // 左段高台
    { x: 420, y: GROUND_Y - 130, w: 260, h: 20 },
    { x: 780, y: GROUND_Y - 240, w: 200, h: 20 },
    // 中段
    { x: 1150, y: GROUND_Y - 120, w: 300, h: 20 },
    { x: 1560, y: GROUND_Y - 220, w: 240, h: 20 },
    { x: 1900, y: GROUND_Y - 130, w: 220, h: 20 },
    // 右段
    { x: 2250, y: GROUND_Y - 200, w: 280, h: 20 },
    { x: 2640, y: GROUND_Y - 110, w: 240, h: 20 },
  ],
}
```

- [ ] **Step 4: 写 `shared/sim.ts`**

```ts
import {
  GRAVITY, JUMP_VELOCITY, MAX_FALL_SPEED,
  PLAYER_W, PLAYER_H, SLOW_FACTOR,
} from './constants'
import type { MapDef, Platform } from './map'
import type { Input, PlayerState, SimAction } from './types'

/** 秒计定时器递减，不会变负 */
function tickDown(v: number, dt: number): number {
  return v > dt ? v - dt : 0
}

function overlaps(
  ax: number, ay: number, aw: number, ah: number, b: Platform,
): boolean {
  return ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y
}

/**
 * 轴分离的实心 AABB 碰撞解算。先解 X 再解 Y。
 * 返回是否站在地面上。
 */
function moveAndCollide(
  ent: { x: number; y: number; vx: number; vy: number },
  w: number, h: number, dt: number, map: MapDef,
): boolean {
  ent.x += ent.vx * dt
  for (const pl of map.platforms) {
    if (!overlaps(ent.x, ent.y, w, h, pl)) continue
    ent.x = ent.vx > 0 ? pl.x - w : pl.x + pl.w
    ent.vx = 0
  }

  if (ent.x < 0) { ent.x = 0; ent.vx = 0 }
  if (ent.x + w > map.width) { ent.x = map.width - w; ent.vx = 0 }

  let onGround = false
  ent.y += ent.vy * dt
  for (const pl of map.platforms) {
    if (!overlaps(ent.x, ent.y, w, h, pl)) continue
    if (ent.vy > 0) {
      ent.y = pl.y - h
      onGround = true
    } else {
      ent.y = pl.y + pl.h
    }
    ent.vy = 0
  }

  if (ent.y > map.height + 400) {
    // 掉出地图，拉回出生点
    ent.x = map.spawnX
    ent.y = map.spawnY
    ent.vx = 0
    ent.vy = 0
  }

  return onGround
}

/**
 * 玩家一个模拟子步。服务器与客户端调用同一份实现。
 * 纯函数：只读取参数、只改 p，不碰随机与时钟。
 * 返回本步触发的动作，服务器据此生成命中盒。
 */
export function stepPlayer(
  p: PlayerState,
  input: Input,
  dt: number,
  map: MapDef,
  moveSpeed: number,
  attackCdMax: number,
  skillCdMax: number,
  castTime: number,
): SimAction[] {
  const actions: SimAction[] = []

  p.attackCd = tickDown(p.attackCd, dt)
  p.skillCd = tickDown(p.skillCd, dt)
  p.stun = tickDown(p.stun, dt)
  p.slow = tickDown(p.slow, dt)

  if (p.dead) {
    p.respawn = tickDown(p.respawn, dt)
    p.vx = 0
    p.vy = 0
    p.anim = 'dead'
    return actions
  }

  // 蓄气中：不可移动、不可再出招，走完产生 castDone
  if (p.castRemain > 0) {
    const before = p.castRemain
    p.castRemain = tickDown(p.castRemain, dt)
    p.vx = 0
    p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL_SPEED)
    p.onGround = moveAndCollide(p, PLAYER_W, PLAYER_H, dt, map)
    p.anim = 'cast'
    if (before > 0 && p.castRemain === 0) actions.push({ type: 'castDone' })
    return actions
  }

  const canAct = p.stun === 0

  let dir = 0
  if (canAct) {
    if (input.left) dir -= 1
    if (input.right) dir += 1
  }

  const speed = moveSpeed * (p.slow > 0 ? SLOW_FACTOR : 1)
  p.vx = dir * speed
  if (dir !== 0) p.facing = dir > 0 ? 1 : -1

  if (canAct && input.jump && p.onGround) {
    p.vy = JUMP_VELOCITY
    p.onGround = false
  }

  p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL_SPEED)
  p.onGround = moveAndCollide(p, PLAYER_W, PLAYER_H, dt, map)

  if (canAct && input.attack && p.attackCd === 0) {
    p.attackCd = attackCdMax
    p.anim = 'attack'
    actions.push({ type: 'attack' })
  } else if (canAct && input.skill && p.skillCd === 0 && p.hasSkill) {
    p.skillCd = skillCdMax
    if (castTime > 0) {
      p.castRemain = castTime
      p.anim = 'cast'
    } else {
      p.anim = 'attack'
      actions.push({ type: 'skill' })
    }
  } else if (!p.onGround) {
    p.anim = 'jump'
  } else if (dir !== 0) {
    p.anim = 'run'
  } else if (p.attackCd === 0) {
    p.anim = 'idle'
  }

  return actions
}

export function clonePlayer(p: PlayerState): PlayerState {
  return { ...p, inventory: p.inventory.map((s) => ({ ...s })) }
}
```

- [ ] **Step 5: 运行测试确认通过**

Run: `npm test -- tests/sim.player.test.ts`
Expected: PASS，全部用例绿

- [ ] **Step 6: 类型检查并提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 巴郡东郊地图与玩家物理模拟"
```

---

### Task 3: 物品与职业配置表

**Files:**
- Create: `shared/items.ts`, `shared/classes.ts`
- Test: `tests/classes.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `types.ts`
- Produces:
  - `shared/items.ts`：`interface ItemDef { id, name, kind, stackable }`、`export const ITEMS: Record<ItemId, ItemDef>`、`export function itemName(id: ItemId): string`
  - `shared/classes.ts`：`type AttackSpec`（5 种原型的联合类型）、`interface ClassConfig`、`export const CLASSES: Record<ClassId, ClassConfig>`、`export const CLASS_IDS: ClassId[]`、`export function isClassId(v: unknown): v is ClassId`、`export function manualFor(cls: ClassId): ItemId`、`export function classOfManual(item: ItemId): ClassId | null`

- [ ] **Step 1: 写失败的测试**

`tests/classes.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { CLASSES, CLASS_IDS, isClassId, manualFor, classOfManual } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import type { ClassId } from '../shared/types'

describe('物品表', () => {
  it('每个 ItemId 都有中文名', () => {
    for (const id of Object.keys(ITEMS) as (keyof typeof ITEMS)[]) {
      expect(ITEMS[id].name.length).toBeGreaterThan(0)
      expect(itemName(id)).toBe(ITEMS[id].name)
    }
  })

  it('五铢与金创药用的是原作名称', () => {
    expect(ITEMS.wuzhu.name).toBe('五铢')
    expect(ITEMS.jinchuangyao.name).toBe('金创药')
  })

  it('金创药是消耗品，材料不是', () => {
    expect(ITEMS.jinchuangyao.kind).toBe('consumable')
    expect(ITEMS.dongwupi.kind).toBe('material')
    expect(ITEMS.mj_kuangyanyong.kind).toBe('manual')
  })
})

describe('职业表', () => {
  it('恰好 4 个职业', () => {
    expect(CLASS_IDS).toEqual(['jianshi', 'haojie', 'yinyangshi', 'xianshushi'])
  })

  it('职业名是原作名称', () => {
    expect(CLASSES.jianshi.name).toBe('剑侍')
    expect(CLASSES.haojie.name).toBe('豪杰')
    expect(CLASSES.yinyangshi.name).toBe('阴阳士')
    expect(CLASSES.xianshushi.name).toBe('仙术士')
  })

  it('技能名是原作招式名', () => {
    expect(CLASSES.jianshi.skillName).toBe('剑荡八荒')
    expect(CLASSES.haojie.skillName).toBe('霸王斧')
    expect(CLASSES.yinyangshi.skillName).toBe('狂炎涌')
    expect(CLASSES.xianshushi.skillName).toBe('真元入体')
  })

  it('spec 的属性数值逐条对上', () => {
    const table: Record<ClassId, [number, number, number, number, number]> = {
      // maxHp, atk, speed, attackCd, skillCd
      jianshi: [120, 12, 220, 0.35, 6],
      haojie: [160, 15, 180, 0.6, 8],
      yinyangshi: [90, 10, 200, 0.5, 7],
      xianshushi: [100, 8, 200, 0.5, 10],
    }
    for (const id of CLASS_IDS) {
      const c = CLASSES[id]
      expect([c.maxHp, c.atk, c.speed, c.attackCd, c.skillCd]).toEqual(table[id])
    }
  })

  it('4 个职业的技能覆盖 4 种不同原型', () => {
    const kinds = CLASS_IDS.map((id) => CLASSES[id].skill.kind)
    expect(new Set(kinds).size).toBe(4)
    expect(kinds).toContain('self_aoe')
    expect(kinds).toContain('melee_box')
    expect(kinds).toContain('ground_aoe')
    expect(kinds).toContain('ally_area')
  })

  it('霸王斧带 2 秒昏迷', () => {
    const s = CLASSES.haojie.skill
    expect(s.kind).toBe('melee_box')
    if (s.kind === 'melee_box') expect(s.stun).toBe(2)
  })

  it('寒冰刺带 1.5 秒减速', () => {
    const a = CLASSES.xianshushi.attack
    expect(a.kind).toBe('projectile')
    if (a.kind === 'projectile') expect(a.slow).toBe(1.5)
  })

  it('狂炎涌蓄气 0.6 秒、半径 80', () => {
    const s = CLASSES.yinyangshi.skill
    expect(s.kind).toBe('ground_aoe')
    if (s.kind === 'ground_aoe') {
      expect(s.castTime).toBe(0.6)
      expect(s.radius).toBe(80)
    }
  })

  it('真元入体是治疗 60 的友方范围', () => {
    const s = CLASSES.xianshushi.skill
    expect(s.kind).toBe('ally_area')
    if (s.kind === 'ally_area') {
      expect(s.heal).toBe(60)
      expect(s.radius).toBe(120)
    }
  })

  it('4 个职业各有一本互不重复的秘籍，且能反查回职业', () => {
    const manuals = CLASS_IDS.map(manualFor)
    expect(new Set(manuals).size).toBe(4)
    for (const id of CLASS_IDS) {
      expect(classOfManual(manualFor(id))).toBe(id)
    }
    expect(classOfManual('wuzhu')).toBeNull()
  })

  it('isClassId 拒绝非法值', () => {
    expect(isClassId('jianshi')).toBe(true)
    expect(isClassId('youxia')).toBe(false)
    expect(isClassId(42)).toBe(false)
    expect(isClassId(null)).toBe(false)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/classes.test.ts`
Expected: FAIL —— `Failed to resolve import "../shared/classes"`

- [ ] **Step 3: 写 `shared/items.ts`**

```ts
import type { ItemId } from './types'

export type ItemKind = 'currency' | 'consumable' | 'material' | 'manual'

export interface ItemDef {
  id: ItemId
  name: string
  kind: ItemKind
  stackable: boolean
}

/** 全部取自《QQ三国》巴郡东郊三种怪的真实掉落 */
export const ITEMS: Record<ItemId, ItemDef> = {
  wuzhu: { id: 'wuzhu', name: '五铢', kind: 'currency', stackable: true },
  jinchuangyao: { id: 'jinchuangyao', name: '金创药', kind: 'consumable', stackable: true },
  xiaoducang: { id: 'xiaoducang', name: '小毒囊', kind: 'material', stackable: true },
  qingshedan: { id: 'qingshedan', name: '青蛇胆', kind: 'material', stackable: true },
  dongwupi: { id: 'dongwupi', name: '动物皮', kind: 'material', stackable: true },
  diaopi: { id: 'diaopi', name: '貂皮', kind: 'material', stackable: true },
  huichengfu: { id: 'huichengfu', name: '回城符', kind: 'material', stackable: true },
  mj_zhenyuanruti: { id: 'mj_zhenyuanruti', name: '真元入体秘籍', kind: 'manual', stackable: false },
  mj_jiandangbahuang: { id: 'mj_jiandangbahuang', name: '剑荡八荒秘籍', kind: 'manual', stackable: false },
  mj_bawangfu: { id: 'mj_bawangfu', name: '霸王斧秘籍', kind: 'manual', stackable: false },
  mj_kuangyanyong: { id: 'mj_kuangyanyong', name: '狂炎涌秘籍', kind: 'manual', stackable: false },
}

export function itemName(id: ItemId): string {
  return ITEMS[id].name
}
```

- [ ] **Step 4: 写 `shared/classes.ts`**

```ts
import type { ClassId, ItemId, ProjKind } from './types'

/**
 * 5 种判定原型。damage 一律是「攻击力倍率」，实际伤害 = round(atk * dmgMul)。
 * stun / slow 单位是秒。
 */
export type AttackSpec =
  | { kind: 'melee_box'; width: number; height: number; offsetX: number; dmgMul: number; stun?: number }
  | { kind: 'self_aoe'; radius: number; dmgMul: number; knockback: number }
  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; maxRange: number; slow?: number }
  | { kind: 'ground_aoe'; castTime: number; range: number; radius: number; dmgMul: number }
  | { kind: 'ally_area'; radius: number; heal: number }

export interface ClassConfig {
  id: ClassId
  name: string
  maxHp: number
  atk: number
  speed: number
  attackCd: number
  skillCd: number
  attackName: string
  skillName: string
  attack: AttackSpec
  skill: AttackSpec
  manual: ItemId
  /** 渲染用主色，Task 19 接入素材前用色块，接入后作为 tint */
  tint: number
}

export const CLASSES: Record<ClassId, ClassConfig> = {
  jianshi: {
    id: 'jianshi', name: '剑侍',
    maxHp: 120, atk: 12, speed: 220, attackCd: 0.35, skillCd: 6,
    attackName: '横剑击', skillName: '剑荡八荒',
    attack: { kind: 'melee_box', width: 44, height: 44, offsetX: 26, dmgMul: 1.0 },
    skill: { kind: 'self_aoe', radius: 90, dmgMul: 1.8, knockback: 180 },
    manual: 'mj_jiandangbahuang',
    tint: 0x4f9dff,
  },
  haojie: {
    id: 'haojie', name: '豪杰',
    maxHp: 160, atk: 15, speed: 180, attackCd: 0.6, skillCd: 8,
    attackName: '斧击', skillName: '霸王斧',
    attack: { kind: 'melee_box', width: 60, height: 52, offsetX: 34, dmgMul: 1.0 },
    skill: { kind: 'melee_box', width: 70, height: 56, offsetX: 38, dmgMul: 1.6, stun: 2 },
    manual: 'mj_bawangfu',
    tint: 0xd9772f,
  },
  yinyangshi: {
    id: 'yinyangshi', name: '阴阳士',
    maxHp: 90, atk: 10, speed: 200, attackCd: 0.5, skillCd: 7,
    attackName: '炽炎袭', skillName: '狂炎涌',
    attack: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12, dmgMul: 1.0, maxRange: 280 },
    skill: { kind: 'ground_aoe', castTime: 0.6, range: 280, radius: 80, dmgMul: 2.2 },
    manual: 'mj_kuangyanyong',
    tint: 0xb45cf2,
  },
  xianshushi: {
    id: 'xianshushi', name: '仙术士',
    maxHp: 100, atk: 8, speed: 200, attackCd: 0.5, skillCd: 10,
    attackName: '寒冰刺', skillName: '真元入体',
    attack: { kind: 'projectile', proj: 'hanbingci', speed: 380, radius: 10, dmgMul: 1.0, maxRange: 260, slow: 1.5 },
    skill: { kind: 'ally_area', radius: 120, heal: 60 },
    manual: 'mj_zhenyuanruti',
    tint: 0x3fd6a8,
  },
  // 《QQ三国》另有「游侠」（远程物理，2017 年加入）与「唤灵」（阵法辅助）。
  // Demo 不实现，见 spec 第 7 节。要加时在此补两行并同步 CLASS_IDS。
}

export const CLASS_IDS: ClassId[] = ['jianshi', 'haojie', 'yinyangshi', 'xianshushi']

export function isClassId(v: unknown): v is ClassId {
  return typeof v === 'string' && (CLASS_IDS as string[]).includes(v)
}

export function manualFor(cls: ClassId): ItemId {
  return CLASSES[cls].manual
}

export function classOfManual(item: ItemId): ClassId | null {
  for (const id of CLASS_IDS) {
    if (CLASSES[id].manual === item) return id
  }
  return null
}

/** 一次出招的最终伤害 */
export function damageOf(atk: number, dmgMul: number): number {
  return Math.round(atk * dmgMul)
}

/** 该职业技能的蓄气时间，无蓄气返回 0 */
export function castTimeOf(cls: ClassId): number {
  const s = CLASSES[cls].skill
  return s.kind === 'ground_aoe' ? s.castTime : 0
}
```

- [ ] **Step 5: 运行测试确认通过**

Run: `npm test -- tests/classes.test.ts`
Expected: PASS

- [ ] **Step 6: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 物品表与 4 职业配置表"
```

---

### Task 4: 网络协议与客户端消息校验

**Files:**
- Create: `shared/protocol.ts`
- Test: `tests/protocol.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `types.ts`、Task 3 的 `classes.ts`
- Produces:
  - 类型：`ClientMsg`、`ServerMsg`、`PlayerNet`、`SelfNet`、`MobNet`、`DropNet`、`ProjNet`、`GameEvent`
  - 函数：`export function parseClientMsg(raw: string): ClientMsg | null`、`export function validNickname(s: unknown): s is string`、`export function sanitizeChat(s: string): string`

- [ ] **Step 1: 写失败的测试**

`tests/protocol.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { parseClientMsg, validNickname, sanitizeChat } from '../shared/protocol'
import { CHAT_MAX_LEN } from '../shared/constants'

describe('validNickname', () => {
  it('接受中文、字母、数字、下划线，1~12 字', () => {
    expect(validNickname('赵子龙')).toBe(true)
    expect(validNickname('Zhao_Yun99')).toBe(true)
    expect(validNickname('甲')).toBe(true)
    expect(validNickname('十二个字十二个字十二')).toBe(true)
  })

  it('拒绝空、超长、含特殊字符、非字符串', () => {
    expect(validNickname('')).toBe(false)
    expect(validNickname('十三个字十三个字十三个')).toBe(false)
    expect(validNickname('<script>')).toBe(false)
    expect(validNickname('赵 云')).toBe(false)
    expect(validNickname(123)).toBe(false)
    expect(validNickname(null)).toBe(false)
  })
})

describe('sanitizeChat', () => {
  it('超长截断到上限', () => {
    expect(sanitizeChat('啊'.repeat(200))).toHaveLength(CHAT_MAX_LEN)
  })

  it('去掉首尾空白、控制字符替换为空格并折叠连续空白', () => {
    expect(sanitizeChat('  你好\n\t ')).toBe('你好')
    expect(sanitizeChat('a  b')).toBe('a b')
    expect(sanitizeChat('a b')).toBe('a b')
  })
})

describe('parseClientMsg', () => {
  it('解析合法的 join', () => {
    const m = parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'jianshi' }))
    expect(m).toEqual({ t: 'join', nickname: '赵云', cls: 'jianshi' })
  })

  it('join 带 token 时保留 token', () => {
    const m = parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'jianshi', token: 'abc' }))
    expect(m).toMatchObject({ t: 'join', token: 'abc' })
  })

  it('join 的职业非法则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'youxia' }))).toBeNull()
  })

  it('join 的昵称非法则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'join', nickname: '', cls: 'jianshi' }))).toBeNull()
  })

  it('解析合法的 input', () => {
    const raw = JSON.stringify({
      t: 'input',
      inputs: [{ seq: 1, left: false, right: true, jump: false, attack: false, skill: false }],
    })
    const m = parseClientMsg(raw)
    expect(m).toMatchObject({ t: 'input' })
    if (m?.t === 'input') {
      expect(m.inputs).toHaveLength(1)
      expect(m.inputs[0].seq).toBe(1)
      expect(m.inputs[0].right).toBe(true)
    }
  })

  it('input 字段类型不对则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: 'x', left: 1 }] }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: 'nope' }))).toBeNull()
  })

  it('input 批量超过 60 条则拒绝', () => {
    const one = { seq: 1, left: false, right: false, jump: false, attack: false, skill: false }
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: Array(61).fill(one) }))).toBeNull()
  })

  it('解析 chat / pickup / useItem', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'chat', text: '  你好  ' })))
      .toEqual({ t: 'chat', text: '你好' })
    expect(parseClientMsg(JSON.stringify({ t: 'pickup', dropId: 'd1' })))
      .toEqual({ t: 'pickup', dropId: 'd1' })
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 3 })))
      .toEqual({ t: 'useItem', slot: 3 })
  })

  it('useItem 槽位越界或非整数则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: -1 }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 8 }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 1.5 }))).toBeNull()
  })

  it('空聊天、坏 JSON、未知类型、非对象一律拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'chat', text: '   ' }))).toBeNull()
    expect(parseClientMsg('{oops')).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'hack' }))).toBeNull()
    expect(parseClientMsg(JSON.stringify([1, 2, 3]))).toBeNull()
    expect(parseClientMsg(JSON.stringify('str'))).toBeNull()
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/protocol.test.ts`
Expected: FAIL —— `Failed to resolve import "../shared/protocol"`

- [ ] **Step 3: 写 `shared/protocol.ts`**

```ts
import { CHAT_MAX_LEN, INVENTORY_SLOTS, NICKNAME_MAX } from './constants'
import { isClassId } from './classes'
import type {
  AnimName, ClassId, Facing, Input, InventorySlot, ItemId, MobType, ProjKind,
} from './types'

// ---------- 客户端 → 服务器 ----------

export type ClientMsg =
  | { t: 'join'; token?: string; nickname: string; cls: ClassId }
  | { t: 'input'; inputs: Input[] }
  | { t: 'chat'; text: string }
  | { t: 'pickup'; dropId: string }
  | { t: 'useItem'; slot: number }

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
  anim: AnimName
  stun: number
  slow: number
  dead: boolean
}

/** 只发给玩家自己的私有字段 */
export interface SelfNet {
  exp: number
  expNext: number
  wuzhu: number
  hasSkill: boolean
  attackCd: number
  skillCd: number
  castRemain: number
  inventory: InventorySlot[]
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
}

export interface DropNet {
  id: string
  itemId: ItemId
  count: number
  x: number
  y: number
}

export interface ProjNet {
  id: string
  kind: ProjKind
  x: number
  y: number
}

export type GameEvent =
  | { type: 'damage'; targetKind: 'mob' | 'player'; targetId: string; amount: number; x: number; y: number }
  | { type: 'heal'; targetId: string; amount: number; x: number; y: number }
  | { type: 'levelup'; playerId: string; level: number }
  | { type: 'death'; kind: 'mob' | 'player'; id: string }
  | { type: 'learn'; playerId: string; skillName: string }
  | { type: 'notice'; playerId: string; text: string }

export type ServerMsg =
  | { t: 'welcome'; playerId: string; token: string; mapId: string; tickRate: number }
  | {
      t: 'snapshot'
      tick: number
      ackSeq: number
      self: SelfNet
      players: PlayerNet[]
      mobs: MobNet[]
      drops: DropNet[]
      projectiles: ProjNet[]
    }
  | { t: 'chat'; playerId: string; nickname: string; text: string }
  | { t: 'event'; ev: GameEvent }
  | { t: 'error'; code: string; message: string }

// ---------- 校验 ----------

const NICKNAME_RE = new RegExp(`^[\\u4e00-\\u9fa5A-Za-z0-9_]{1,${NICKNAME_MAX}}$`)
const MAX_INPUTS_PER_MSG = 60

export function validNickname(s: unknown): s is string {
  return typeof s === 'string' && NICKNAME_RE.test(s)
}

export function sanitizeChat(s: string): string {
  return s
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CHAT_MAX_LEN)
}

function isBool(v: unknown): v is boolean {
  return typeof v === 'boolean'
}

function parseInput(v: unknown): Input | null {
  if (typeof v !== 'object' || v === null) return null
  const o = v as Record<string, unknown>
  if (!Number.isInteger(o.seq) || (o.seq as number) < 0) return null
  if (!isBool(o.left) || !isBool(o.right) || !isBool(o.jump) || !isBool(o.attack) || !isBool(o.skill)) return null
  return {
    seq: o.seq as number,
    left: o.left,
    right: o.right,
    jump: o.jump,
    attack: o.attack,
    skill: o.skill,
  }
}

/**
 * 把一条原始 WS 文本解析成受信任的 ClientMsg。
 * 任何不符合形状的输入一律返回 null —— 调用方据此丢弃或断连。
 */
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
      const msg: ClientMsg = { t: 'join', nickname: o.nickname, cls: o.cls }
      if (typeof o.token === 'string' && o.token.length > 0 && o.token.length <= 64) {
        return { ...msg, token: o.token }
      }
      return msg
    }
    case 'input': {
      if (!Array.isArray(o.inputs)) return null
      if (o.inputs.length === 0 || o.inputs.length > MAX_INPUTS_PER_MSG) return null
      const inputs: Input[] = []
      for (const raw of o.inputs) {
        const parsed = parseInput(raw)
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
    default:
      return null
  }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- tests/protocol.test.ts`
Expected: PASS

- [ ] **Step 5: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 网络协议定义与客户端消息校验"
```

---

### Task 5: 服务器骨架 —— 静态托管、WS 握手、20Hz 权威循环

**Files:**
- Create: `server/room.ts`, `server/net.ts`, `server/loop.ts`, `server/index.ts`
- Test: `tests/server.join.test.ts`

**Interfaces:**
- Consumes: Task 1~4 全部
- Produces:
  - `server/room.ts`：`interface ClientCtx`、`class Room`、`export function newPlayer(id, nickname, cls, map): PlayerState`
  - `server/loop.ts`：`export function runTick(room: Room): void`、`export function buildSnapshot(room: Room, clientId: string): ServerMsg`
  - `server/net.ts`：`export function attachConnection(room: Room, ws: WebSocket): void`
  - `server/index.ts`：`interface ServerHandle { port, room, close() }`、`export async function startServer(port?: number): Promise<ServerHandle>`

- [ ] **Step 1: 写失败的集成测试**

`tests/server.join.test.ts`：

```ts
import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { startServer, type ServerHandle } from '../server/index'
import { newPlayer } from '../server/room'
import type { ServerMsg } from '../shared/protocol'
import { ROOM_CAPACITY } from '../shared/constants'

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

function connect(port: number): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  return new Promise((res, rej) => {
    ws.once('open', () => res(ws))
    ws.once('error', rej)
  })
}

function nextMsg(ws: WebSocket, t: ServerMsg['t'], timeoutMs = 3000): Promise<ServerMsg> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => {
      ws.off('message', onMsg)
      rej(new Error(`等待 ${t} 超时`))
    }, timeoutMs)
    function onMsg(data: WebSocket.RawData) {
      const msg = JSON.parse(data.toString()) as ServerMsg
      if (msg.t !== t) return
      clearTimeout(timer)
      ws.off('message', onMsg)
      res(msg)
    }
    ws.on('message', onMsg)
  })
}

function waitFor(ws: WebSocket, pred: (m: ServerMsg) => boolean, timeoutMs = 5000): Promise<ServerMsg> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => {
      ws.off('message', onMsg)
      rej(new Error('等待条件超时'))
    }, timeoutMs)
    function onMsg(data: WebSocket.RawData) {
      const msg = JSON.parse(data.toString()) as ServerMsg
      if (!pred(msg)) return
      clearTimeout(timer)
      ws.off('message', onMsg)
      res(msg)
    }
    ws.on('message', onMsg)
  })
}

function joinMsg(nickname: string, cls = 'jianshi') {
  return JSON.stringify({ t: 'join', nickname, cls })
}

function inputBatch(startSeq: number, n: number, over: Record<string, boolean> = {}) {
  const inputs = []
  for (let i = 0; i < n; i++) {
    inputs.push({
      seq: startSeq + i,
      left: false, right: false, jump: false, attack: false, skill: false,
      ...over,
    })
  }
  return JSON.stringify({ t: 'input', inputs })
}

describe('服务器握手', () => {
  it('合法 join 返回 welcome 并带回 token', async () => {
    handle = await startServer(0)
    const ws = await connect(handle.port)
    ws.send(joinMsg('赵子龙'))
    const msg = await nextMsg(ws, 'welcome')
    expect(msg.t).toBe('welcome')
    if (msg.t === 'welcome') {
      expect(msg.mapId).toBe('bajun_east')
      expect(msg.tickRate).toBe(20)
      expect(msg.token.length).toBeGreaterThan(0)
    }
    expect(handle.room.players.size).toBe(1)
  })

  it('非法昵称被拒绝并断连', async () => {
    handle = await startServer(0)
    const ws = await connect(handle.port)
    ws.send(JSON.stringify({ t: 'join', nickname: '<script>', cls: 'jianshi' }))
    const msg = await nextMsg(ws, 'error')
    if (msg.t === 'error') expect(msg.code).toBe('BAD_MESSAGE')
    expect(handle.room.players.size).toBe(0)
  })

  it('房间满员时拒绝新连接', async () => {
    handle = await startServer(0)
    for (let i = 0; i < ROOM_CAPACITY; i++) {
      const p = newPlayer(`bot${i}`, `机器人${i}`, 'jianshi', handle.room.map)
      handle.room.addPlayer(p, {
        id: p.id, token: `t${i}`, send: () => {},
        inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
        lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
      })
    }
    const ws = await connect(handle.port)
    ws.send(joinMsg('迟到者'))
    const msg = await nextMsg(ws, 'error')
    if (msg.t === 'error') expect(msg.code).toBe('ROOM_FULL')
  })

  it('未先 join 就发 input 会被断连', async () => {
    handle = await startServer(0)
    const ws = await connect(handle.port)
    const closed = new Promise<void>((res) => ws.once('close', () => res()))
    ws.send(inputBatch(0, 3))
    await closed
    expect(handle.room.players.size).toBe(0)
  })
})

describe('权威循环', () => {
  it('应用输入后玩家向右移动，ackSeq 推进', async () => {
    handle = await startServer(0)
    const ws = await connect(handle.port)
    ws.send(joinMsg('赵子龙'))
    const welcome = await nextMsg(ws, 'welcome')
    const myId = welcome.t === 'welcome' ? welcome.playerId : ''

    const first = await nextMsg(ws, 'snapshot')
    const x0 = first.t === 'snapshot' ? first.players.find((p) => p.id === myId)!.x : 0

    ws.send(inputBatch(0, 60, { right: true }))
    const done = await waitFor(ws, (m) => m.t === 'snapshot' && m.ackSeq >= 59)
    expect(done.t).toBe('snapshot')
    if (done.t === 'snapshot') {
      const me = done.players.find((p) => p.id === myId)!
      expect(me.x).toBeGreaterThan(x0 + 150)
      expect(me.nickname).toBe('赵子龙')
      expect(me.maxHp).toBe(120)
      expect(done.self.expNext).toBe(100)
    }
  })

  it('重复 seq 被去重，不会二次生效', async () => {
    handle = await startServer(0)
    const ws = await connect(handle.port)
    ws.send(joinMsg('甲'))
    await nextMsg(ws, 'welcome')

    ws.send(inputBatch(0, 30, { right: true }))
    ws.send(inputBatch(0, 30, { right: true }))
    await waitFor(ws, (m) => m.t === 'snapshot' && m.ackSeq >= 29)

    const client = [...handle.room.clients.values()][0]
    expect(client.lastSeqAccepted).toBe(29)
  })

  it('两个玩家能在彼此的快照里看到对方', async () => {
    handle = await startServer(0)
    const a = await connect(handle.port)
    a.send(joinMsg('甲'))
    await nextMsg(a, 'welcome')
    const b = await connect(handle.port)
    b.send(joinMsg('乙', 'haojie'))
    await nextMsg(b, 'welcome')

    const snap = await waitFor(a, (m) => m.t === 'snapshot' && m.players.length === 2)
    if (snap.t === 'snapshot') {
      const names = snap.players.map((p) => p.nickname).sort()
      expect(names).toEqual(['乙', '甲'])
      expect(snap.players.find((p) => p.nickname === '乙')!.maxHp).toBe(160)
    }
  })

  it('断开连接后玩家从房间移除', async () => {
    handle = await startServer(0)
    const ws = await connect(handle.port)
    ws.send(joinMsg('甲'))
    await nextMsg(ws, 'welcome')
    expect(handle.room.players.size).toBe(1)
    ws.close()
    await new Promise((r) => setTimeout(r, 200))
    expect(handle.room.players.size).toBe(0)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/server.join.test.ts`
Expected: FAIL —— `Failed to resolve import "../server/index"`

- [ ] **Step 3: 写 `server/room.ts`**

```ts
import { CLASSES } from '../shared/classes'
import { BAJUN_EAST, type MapDef } from '../shared/map'
import { ROOM_CAPACITY } from '../shared/constants'
import type { GameEvent, ServerMsg } from '../shared/protocol'
import type {
  ClassId, DropState, Input, MobState, PlayerState, ProjectileState,
} from '../shared/types'

export interface ClientCtx {
  id: string
  token: string
  send(msg: ServerMsg): void
  /** 待应用的输入，按 seq 递增 */
  inputQueue: Input[]
  /** 收下过的最大 seq，用于去重 */
  lastSeqAccepted: number
  /** 已应用到模拟的最大 seq，回给客户端做和解 */
  lastAckSeq: number
  lastInputApplied: Input | null
  /** 连续用不到新输入的子步数，超过 3 tick（9 子步）后视为静止 */
  missedSubsteps: number
  /** 输入配额，每 tick 按速率回充 */
  inputBudget: number
  /** 聊天冷却剩余秒数 */
  chatCooldown: number
}

export function newPlayer(
  id: string, nickname: string, cls: ClassId, map: MapDef,
): PlayerState {
  const c = CLASSES[cls]
  return {
    id,
    nickname,
    cls,
    x: map.spawnX,
    y: map.spawnY,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    hp: c.maxHp,
    maxHp: c.maxHp,
    atk: c.atk,
    level: 1,
    exp: 0,
    wuzhu: 0,
    hasSkill: false,
    inventory: [],
    attackCd: 0,
    skillCd: 0,
    stun: 0,
    slow: 0,
    castRemain: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
  }
}

export class Room {
  readonly map: MapDef = BAJUN_EAST
  tick = 0
  players = new Map<string, PlayerState>()
  clients = new Map<string, ClientCtx>()
  mobs = new Map<string, MobState>()
  drops = new Map<string, DropState>()
  projectiles = new Map<string, ProjectileState>()
  /** 本 tick 产生的事件，广播后清空 */
  events: GameEvent[] = []

  isFull(): boolean {
    return this.players.size >= ROOM_CAPACITY
  }

  addPlayer(p: PlayerState, ctx: ClientCtx): void {
    this.players.set(p.id, p)
    this.clients.set(p.id, ctx)
  }

  removePlayer(id: string): void {
    this.players.delete(id)
    this.clients.delete(id)
  }

  broadcast(msg: ServerMsg): void {
    for (const c of this.clients.values()) c.send(msg)
  }
}
```

- [ ] **Step 4: 写 `server/loop.ts`**

```ts
import { CLASSES, castTimeOf } from '../shared/classes'
import {
  MAX_INPUTS_PER_SEC, SIM_DT, SUBSTEPS_PER_TICK, TICK_DT,
} from '../shared/constants'
import { expToNext } from '../shared/constants'
import { stepPlayer } from '../shared/sim'
import type { ServerMsg, PlayerNet, SelfNet } from '../shared/protocol'
import type { Input } from '../shared/types'
import type { ClientCtx, Room } from './room'

const IDLE_INPUT: Input = {
  seq: -1, left: false, right: false, jump: false, attack: false, skill: false,
}
const MAX_MISSED_SUBSTEPS = SUBSTEPS_PER_TICK * 3

/** 取本子步该用的输入：队列有就用队列，没有就沿用上一条，超时后静止 */
function nextInput(c: ClientCtx): Input {
  const queued = c.inputQueue.shift()
  if (queued) {
    c.lastAckSeq = queued.seq
    c.lastInputApplied = queued
    c.missedSubsteps = 0
    return queued
  }
  c.missedSubsteps++
  if (c.missedSubsteps <= MAX_MISSED_SUBSTEPS && c.lastInputApplied) {
    return c.lastInputApplied
  }
  return IDLE_INPUT
}

function applyInputs(room: Room): void {
  for (const [id, p] of room.players) {
    const c = room.clients.get(id)
    if (!c) continue
    const cfg = CLASSES[p.cls]
    const cast = castTimeOf(p.cls)
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      const input = nextInput(c)
      stepPlayer(p, input, SIM_DT, room.map, cfg.speed, cfg.attackCd, cfg.skillCd, cast)
      // Task 10 起在这里消费 stepPlayer 返回的 SimAction，生成命中盒
    }
  }
}

function refillBudgets(room: Room): void {
  for (const c of room.clients.values()) {
    c.inputBudget = Math.min(MAX_INPUTS_PER_SEC, c.inputBudget + MAX_INPUTS_PER_SEC * TICK_DT)
    c.chatCooldown = c.chatCooldown > TICK_DT ? c.chatCooldown - TICK_DT : 0
  }
}

function playerNet(p: import('../shared/types').PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: Math.round(p.x * 100) / 100,
    y: Math.round(p.y * 100) / 100,
    vx: Math.round(p.vx), vy: Math.round(p.vy),
    facing: p.facing, hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead,
  }
}

export function buildSnapshot(room: Room, clientId: string): ServerMsg {
  const me = room.players.get(clientId)!
  const c = room.clients.get(clientId)!
  const self: SelfNet = {
    exp: me.exp,
    expNext: expToNext(me.level),
    wuzhu: me.wuzhu,
    hasSkill: me.hasSkill,
    attackCd: me.attackCd,
    skillCd: me.skillCd,
    castRemain: me.castRemain,
    inventory: me.inventory,
  }
  return {
    t: 'snapshot',
    tick: room.tick,
    ackSeq: c.lastAckSeq,
    self,
    players: [...room.players.values()].map(playerNet),
    mobs: [],        // Task 9 填充
    drops: [],       // Task 14 填充
    projectiles: [], // Task 11 填充
  }
}

export function runTick(room: Room): void {
  room.tick++
  room.events = []
  refillBudgets(room)
  applyInputs(room)

  for (const [id, c] of room.clients) {
    if (!room.players.has(id)) continue
    c.send(buildSnapshot(room, id))
  }
  for (const ev of room.events) {
    room.broadcast({ t: 'event', ev })
  }
}
```

- [ ] **Step 5: 写 `server/net.ts`**

```ts
import { randomUUID } from 'node:crypto'
import type { WebSocket } from 'ws'
import { TICK_RATE } from '../shared/constants'
import { parseClientMsg } from '../shared/protocol'
import type { ServerMsg } from '../shared/protocol'
import { newPlayer, type Room } from './room'

const INPUT_QUEUE_MAX = 180

export function attachConnection(room: Room, ws: WebSocket): void {
  let playerId: string | null = null

  const send = (msg: ServerMsg): void => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(msg))
  }

  const reject = (code: string, message: string): void => {
    send({ t: 'error', code, message })
    ws.close()
  }

  ws.on('message', (data) => {
    const msg = parseClientMsg(data.toString())
    if (!msg) {
      reject('BAD_MESSAGE', '消息格式非法')
      return
    }

    if (msg.t === 'join') {
      if (playerId) return
      if (room.isFull()) {
        reject('ROOM_FULL', '房间已满，最多 20 人')
        return
      }
      const id = randomUUID()
      const token = msg.token ?? randomUUID()
      const p = newPlayer(id, msg.nickname, msg.cls, room.map)
      room.addPlayer(p, {
        id, token, send,
        inputQueue: [],
        lastSeqAccepted: -1,
        lastAckSeq: -1,
        lastInputApplied: null,
        missedSubsteps: 0,
        inputBudget: 0,
        chatCooldown: 0,
      })
      playerId = id
      send({ t: 'welcome', playerId: id, token, mapId: room.map.id, tickRate: TICK_RATE })
      return
    }

    if (!playerId) {
      reject('NOT_JOINED', '尚未加入房间')
      return
    }
    const c = room.clients.get(playerId)
    if (!c) return

    switch (msg.t) {
      case 'input': {
        if (c.inputBudget < msg.inputs.length) return // 超配额，整批丢弃
        c.inputBudget -= msg.inputs.length
        const ordered = [...msg.inputs].sort((a, b) => a.seq - b.seq)
        for (const inp of ordered) {
          if (inp.seq <= c.lastSeqAccepted) continue // 去重
          c.lastSeqAccepted = inp.seq
          c.inputQueue.push(inp)
        }
        if (c.inputQueue.length > INPUT_QUEUE_MAX) {
          c.inputQueue.splice(0, c.inputQueue.length - INPUT_QUEUE_MAX)
        }
        break
      }
      case 'chat':
        break // Task 13 实现
      case 'pickup':
        break // Task 14 实现
      case 'useItem':
        break // Task 15 实现
    }
  })

  ws.on('close', () => {
    if (playerId) room.removePlayer(playerId)
  })

  ws.on('error', () => {
    if (playerId) room.removePlayer(playerId)
  })
}
```

- [ ] **Step 6: 写 `server/index.ts`**

```ts
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import express from 'express'
import { WebSocketServer } from 'ws'
import { TICK_DT } from '../shared/constants'
import { runTick } from './loop'
import { attachConnection } from './net'
import { Room } from './room'

export interface ServerHandle {
  port: number
  room: Room
  close(): Promise<void>
}

export async function startServer(port = 3000): Promise<ServerHandle> {
  const app = express()
  const here = path.dirname(fileURLToPath(import.meta.url))
  // Vite 产物；未 build 时该目录不存在，express.static 会直接 404，不影响 WS
  app.use(express.static(path.resolve(here, '../dist/client')))

  const httpServer = http.createServer(app)
  const wss = new WebSocketServer({ server: httpServer })
  const room = new Room()

  wss.on('connection', (ws) => attachConnection(room, ws))

  const timer = setInterval(() => runTick(room), TICK_DT * 1000)

  await new Promise<void>((res) => httpServer.listen(port, res))
  const addr = httpServer.address()
  const actualPort = typeof addr === 'object' && addr !== null ? addr.port : port

  return {
    port: actualPort,
    room,
    async close() {
      clearInterval(timer)
      for (const client of wss.clients) client.terminate()
      wss.close()
      await new Promise<void>((res) => httpServer.close(() => res()))
    },
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href

if (invokedDirectly) {
  const port = Number(process.env.PORT ?? 3000)
  startServer(port).then((h) => {
    console.log(`巴郡东郊已开服：http://localhost:${h.port}`)
  })
}
```

- [ ] **Step 7: 运行测试确认通过**

Run: `npm test -- tests/server.join.test.ts`
Expected: PASS，9 个用例全绿

- [ ] **Step 8: 手动启动确认服务器能跑**

Run: `npm start`
Expected: 输出 `巴郡东郊已开服：http://localhost:3000`，Ctrl-C 退出

- [ ] **Step 9: 提交**

```bash
npm run typecheck
npm test
git add -A
git commit -m "feat: 服务器骨架，WS 握手与 20Hz 权威循环"
```

---

### Task 6: 客户端预测与和解

**Files:**
- Create: `client/net/Reconciler.ts`
- Test: `tests/reconciler.test.ts`

**Interfaces:**
- Consumes: `shared/sim.ts`、`shared/classes.ts`、`shared/protocol.ts`
- Produces: `class Reconciler`，方法 `init(p: PlayerState): void`、`get local(): PlayerState`、`predict(input: Input, map: MapDef): void`、`reconcile(net: PlayerNet, self: SelfNet, ackSeq: number, map: MapDef): number`（返回纠偏距离，单位 px）、`get pendingCount(): number`

- [ ] **Step 1: 写失败的测试**

`tests/reconciler.test.ts`：

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES } from '../shared/classes'
import { SIM_DT } from '../shared/constants'
import { stepPlayer, clonePlayer } from '../shared/sim'
import type { Input, PlayerState } from '../shared/types'
import type { PlayerNet, SelfNet } from '../shared/protocol'

function mkPlayer(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: 200, y: 100, vx: 0, vy: 0, facing: 1, onGround: false,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
  }
}

function mkInput(seq: number, over: Partial<Input> = {}): Input {
  return { seq, left: false, right: false, jump: false, attack: false, skill: false, ...over }
}

function toNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead,
  }
}

const SELF: SelfNet = {
  exp: 0, expNext: 100, wuzhu: 0, hasSkill: false,
  attackCd: 0, skillCd: 0, castRemain: 0, inventory: [],
}

/** 独立跑一遍权威模拟，作为对照组 */
function authoritative(from: PlayerState, inputs: Input[]): PlayerState {
  const p = clonePlayer(from)
  const c = CLASSES.jianshi
  for (const inp of inputs) {
    stepPlayer(p, inp, SIM_DT, BAJUN_EAST, c.speed, c.attackCd, c.skillCd, 0)
  }
  return p
}

describe('Reconciler', () => {
  let r: Reconciler
  let start: PlayerState

  beforeEach(() => {
    start = mkPlayer()
    r = new Reconciler()
    r.init(clonePlayer(start))
  })

  it('predict 会立刻改变本地状态', () => {
    const x0 = r.local.x
    r.predict(mkInput(0, { right: true }), BAJUN_EAST)
    expect(r.local.x).toBeGreaterThan(x0)
    expect(r.pendingCount).toBe(1)
  })

  it('服务器确认全部输入后，pending 清空且位置等于服务器位置', () => {
    const inputs = [0, 1, 2].map((i) => mkInput(i, { right: true }))
    for (const inp of inputs) r.predict(inp, BAJUN_EAST)
    const srv = authoritative(start, inputs)

    const drift = r.reconcile(toNet(srv), SELF, 2, BAJUN_EAST)
    expect(r.pendingCount).toBe(0)
    expect(r.local.x).toBeCloseTo(srv.x, 6)
    expect(drift).toBeLessThan(0.001)
  })

  it('服务器只确认到一半时，未确认的输入被重放，结果与全量权威模拟一致', () => {
    const inputs = [0, 1, 2, 3, 4, 5].map((i) => mkInput(i, { right: true }))
    for (const inp of inputs) r.predict(inp, BAJUN_EAST)

    const srvHalf = authoritative(start, inputs.slice(0, 3))
    const srvFull = authoritative(start, inputs)

    r.reconcile(toNet(srvHalf), SELF, 2, BAJUN_EAST)
    expect(r.pendingCount).toBe(3)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
  })

  it('连续和解不产生震荡：无丢包时每次纠偏距离都趋近于 0', () => {
    const drifts: number[] = []
    let srv = clonePlayer(start)
    for (let seq = 0; seq < 30; seq++) {
      const inp = mkInput(seq, { right: true })
      r.predict(inp, BAJUN_EAST)
      srv = authoritative(srv, [inp])
      drifts.push(r.reconcile(toNet(srv), SELF, seq, BAJUN_EAST))
    }
    for (const d of drifts) expect(d).toBeLessThan(0.001)
  })

  it('服务器把玩家拉回时，本地立刻跟随服务器位置', () => {
    for (let seq = 0; seq < 5; seq++) r.predict(mkInput(seq, { right: true }), BAJUN_EAST)
    const yanked = clonePlayer(start)
    yanked.x = 50
    yanked.y = 300

    const drift = r.reconcile(toNet(yanked), SELF, 4, BAJUN_EAST)
    expect(drift).toBeGreaterThan(100)
    expect(r.local.x).toBeCloseTo(50, 6)
    expect(r.local.y).toBeCloseTo(300, 6)
  })

  it('权威字段（hp/level/hasSkill）以服务器为准，不被本地预测覆盖', () => {
    r.predict(mkInput(0, { right: true }), BAJUN_EAST)
    const srv = authoritative(start, [mkInput(0, { right: true })])
    srv.hp = 33
    srv.level = 4
    r.reconcile(toNet(srv), { ...SELF, hasSkill: true, exp: 77, wuzhu: 12 }, 0, BAJUN_EAST)

    expect(r.local.hp).toBe(33)
    expect(r.local.level).toBe(4)
    expect(r.local.hasSkill).toBe(true)
    expect(r.local.exp).toBe(77)
    expect(r.local.wuzhu).toBe(12)
  })

  it('已确认的输入被丢弃，不会被二次重放', () => {
    for (let seq = 0; seq < 10; seq++) r.predict(mkInput(seq, { right: true }), BAJUN_EAST)
    r.reconcile(toNet(authoritative(start, [])), SELF, 7, BAJUN_EAST)
    expect(r.pendingCount).toBe(2)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/reconciler.test.ts`
Expected: FAIL —— `Failed to resolve import "../client/net/Reconciler"`

- [ ] **Step 3: 写 `client/net/Reconciler.ts`**

```ts
import { CLASSES, castTimeOf } from '../../shared/classes'
import { SIM_DT } from '../../shared/constants'
import type { MapDef } from '../../shared/map'
import type { PlayerNet, SelfNet } from '../../shared/protocol'
import { clonePlayer, stepPlayer } from '../../shared/sim'
import type { Input, PlayerState } from '../../shared/types'

/**
 * 本地预测与服务器和解。
 *
 * 预测：每采样一个输入就立刻在本地跑一遍 stepPlayer，并把输入压进 pending。
 * 和解：服务器快照到达后，丢掉已确认的输入，把服务器状态作为新基准，
 *       再把剩下的 pending 重放一遍——因为两端跑的是 shared/sim 里的同一份代码，
 *       无丢包时重放结果与本地预测逐位相同，纠偏距离为 0，画面不会抖。
 */
export class Reconciler {
  private state: PlayerState | null = null
  private pending: Input[] = []

  init(p: PlayerState): void {
    this.state = p
    this.pending = []
  }

  get local(): PlayerState {
    if (!this.state) throw new Error('Reconciler 未 init')
    return this.state
  }

  get pendingCount(): number {
    return this.pending.length
  }

  private step(p: PlayerState, input: Input, map: MapDef): void {
    const cfg = CLASSES[p.cls]
    stepPlayer(p, input, SIM_DT, map, cfg.speed, cfg.attackCd, cfg.skillCd, castTimeOf(p.cls))
  }

  predict(input: Input, map: MapDef): void {
    const p = this.local
    this.pending.push(input)
    this.step(p, input, map)
  }

  /** 返回本次纠偏的距离（px），调用方据此决定是否平滑过渡 */
  reconcile(net: PlayerNet, self: SelfNet, ackSeq: number, map: MapDef): number {
    const prev = this.local
    const prevX = prev.x
    const prevY = prev.y

    this.pending = this.pending.filter((i) => i.seq > ackSeq)

    const base = clonePlayer(prev)
    base.x = net.x
    base.y = net.y
    base.vx = net.vx
    base.vy = net.vy
    base.facing = net.facing
    base.hp = net.hp
    base.maxHp = net.maxHp
    base.level = net.level
    base.stun = net.stun
    base.slow = net.slow
    base.dead = net.dead
    base.exp = self.exp
    base.wuzhu = self.wuzhu
    base.hasSkill = self.hasSkill
    base.attackCd = self.attackCd
    base.skillCd = self.skillCd
    base.castRemain = self.castRemain
    base.inventory = self.inventory.map((s) => ({ ...s }))

    for (const input of this.pending) this.step(base, input, map)

    this.state = base
    return Math.hypot(base.x - prevX, base.y - prevY)
  }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- tests/reconciler.test.ts`
Expected: PASS，7 个用例全绿

- [ ] **Step 5: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 客户端预测与服务器和解"
```

---

### Task 7: 远端实体延迟插值

**Files:**
- Create: `client/net/Interpolator.ts`
- Test: `tests/interpolator.test.ts`

**Interfaces:**
- Consumes: 无（泛型，只要求实体有 `id`/`x`/`y`）
- Produces: `class Interpolator<T extends { id: string; x: number; y: number }>`，方法 `push(timeMs: number, items: T[]): void`、`sample(renderTimeMs: number): T[]`、`clear(): void`

- [ ] **Step 1: 写失败的测试**

`tests/interpolator.test.ts`：

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface Ent { id: string; x: number; y: number; hp: number }

function ent(id: string, x: number, y: number, hp = 10): Ent {
  return { id, x, y, hp }
}

describe('Interpolator', () => {
  let it2: Interpolator<Ent>

  beforeEach(() => {
    it2 = new Interpolator<Ent>()
  })

  it('两帧之间取中点做线性插值', () => {
    it2.push(1000, [ent('a', 0, 100)])
    it2.push(1050, [ent('a', 100, 200)])
    const [a] = it2.sample(1025)
    expect(a.x).toBeCloseTo(50, 6)
    expect(a.y).toBeCloseTo(150, 6)
  })

  it('非中点按比例插值', () => {
    it2.push(1000, [ent('a', 0, 0)])
    it2.push(1100, [ent('a', 100, 0)])
    expect(it2.sample(1080)[0].x).toBeCloseTo(80, 6)
  })

  it('非位置字段取较新那帧的值', () => {
    it2.push(1000, [ent('a', 0, 0, 10)])
    it2.push(1050, [ent('a', 100, 0, 3)])
    expect(it2.sample(1025)[0].hp).toBe(3)
  })

  it('渲染时间超过最新帧时钳到最新帧', () => {
    it2.push(1000, [ent('a', 0, 0)])
    it2.push(1050, [ent('a', 100, 0)])
    expect(it2.sample(9999)[0].x).toBe(100)
  })

  it('渲染时间早于最旧帧时钳到最旧帧', () => {
    it2.push(1000, [ent('a', 10, 0)])
    it2.push(1050, [ent('a', 100, 0)])
    expect(it2.sample(0)[0].x).toBe(10)
  })

  it('只有一帧时直接返回该帧', () => {
    it2.push(1000, [ent('a', 7, 8)])
    expect(it2.sample(1234)).toEqual([ent('a', 7, 8)])
  })

  it('没有任何帧时返回空数组', () => {
    expect(it2.sample(1000)).toEqual([])
  })

  it('新出现的实体在旧帧里找不到时，直接用新帧位置', () => {
    it2.push(1000, [ent('a', 0, 0)])
    it2.push(1050, [ent('a', 100, 0), ent('b', 500, 0)])
    const out = it2.sample(1025)
    expect(out.find((e) => e.id === 'b')!.x).toBe(500)
  })

  it('消失的实体不再出现在采样结果里', () => {
    it2.push(1000, [ent('a', 0, 0), ent('b', 500, 0)])
    it2.push(1050, [ent('a', 100, 0)])
    const ids = it2.sample(1025).map((e) => e.id)
    expect(ids).toEqual(['a'])
  })

  it('缓冲区不会无限增长', () => {
    for (let i = 0; i < 500; i++) it2.push(1000 + i * 50, [ent('a', i, 0)])
    expect(it2.sample(1000 + 499 * 50)[0].x).toBe(499)
    expect(it2.bufferSize).toBeLessThanOrEqual(40)
  })

  it('clear 后回到空状态', () => {
    it2.push(1000, [ent('a', 0, 0)])
    it2.clear()
    expect(it2.sample(1000)).toEqual([])
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/interpolator.test.ts`
Expected: FAIL —— `Failed to resolve import "../client/net/Interpolator"`

- [ ] **Step 3: 写 `client/net/Interpolator.ts`**

```ts
interface Frame<T> {
  timeMs: number
  items: T[]
}

const MAX_FRAMES = 40 // 40 × 50ms = 2 秒缓冲，足够覆盖 100ms 插值延迟与抖动

/**
 * 远端实体的延迟插值。
 *
 * 快照按到达时刻入缓冲；渲染时用 `now - INTERP_DELAY_MS` 去缓冲里取样，
 * 在夹住该时刻的两帧之间对 x/y 线性插值，其余字段取较新那帧。
 * 落后 100ms 换来的是远端实体不抖、不瞬移。
 */
export class Interpolator<T extends { id: string; x: number; y: number }> {
  private frames: Frame<T>[] = []

  get bufferSize(): number {
    return this.frames.length
  }

  push(timeMs: number, items: T[]): void {
    this.frames.push({ timeMs, items })
    if (this.frames.length > MAX_FRAMES) {
      this.frames.splice(0, this.frames.length - MAX_FRAMES)
    }
  }

  clear(): void {
    this.frames = []
  }

  sample(renderTimeMs: number): T[] {
    if (this.frames.length === 0) return []
    if (this.frames.length === 1) return this.frames[0].items

    const oldest = this.frames[0]
    const newest = this.frames[this.frames.length - 1]
    if (renderTimeMs <= oldest.timeMs) return oldest.items
    if (renderTimeMs >= newest.timeMs) return newest.items

    let older = oldest
    let newer = newest
    for (let i = 0; i < this.frames.length - 1; i++) {
      if (this.frames[i].timeMs <= renderTimeMs && renderTimeMs <= this.frames[i + 1].timeMs) {
        older = this.frames[i]
        newer = this.frames[i + 1]
        break
      }
    }

    const span = newer.timeMs - older.timeMs
    const t = span > 0 ? (renderTimeMs - older.timeMs) / span : 1

    const olderById = new Map(older.items.map((e) => [e.id, e]))
    return newer.items.map((cur) => {
      const prev = olderById.get(cur.id)
      if (!prev) return cur // 新出现的实体没有历史，直接用当前帧
      return { ...cur, x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t }
    })
  }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- tests/interpolator.test.ts`
Expected: PASS，11 个用例全绿

- [ ] **Step 5: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 远端实体延迟插值"
```

---

### Task 8: 客户端骨架 —— 色块渲染的可联机画面

**Files:**
- Create: `client/index.html`, `client/main.ts`, `client/input/Keys.ts`, `client/net/Connection.ts`, `client/render/Sprites.ts`, `client/scenes/GameScene.ts`
- Modify: `tsconfig.json`（`types` 加 `vite/client`）
- Test: 手动（两个浏览器窗口）

**Interfaces:**
- Consumes: Task 6 的 `Reconciler`、Task 7 的 `Interpolator`、Task 4 的 `protocol`
- Produces:
  - `client/input/Keys.ts`：`class Keys`，方法 `attach(): void`、`detach(): void`、`sample(): Omit<Input,'seq'>`、`consumePress(code: string): boolean`、字段 `chatActive: boolean`
  - `client/net/Connection.ts`：`class Connection`，构造 `(url: string, handlers: ConnHandlers)`、方法 `open(join): void`、`send(msg: ClientMsg): void`、`close(): void`
  - `client/render/Sprites.ts`：`drawPlatforms(scene, map)`、`makeBody(scene, w, h, tint)`、`makeLabel(scene, text)`
  - `client/scenes/GameScene.ts`：`class GameScene extends Phaser.Scene`，scene key `'game'`

> **设计取舍：加入界面与聊天输入用原生 HTML，不用 Phaser。** Phaser 的 canvas 内没有真正的文本输入，中文输入法（IME）在 canvas 上无法正常候选。昵称和聊天都必须能打中文，所以这两处用页面上的 `<input>`。别人的聊天气泡仍然走 Phaser `Text` 渲染——spec 要求的是渲染路径不碰 HTML，输入框不违反这一点。
>
> 因此不建 `BootScene`：加入表单是 `index.html` 里的静态标签，提交后才启动 Phaser。Spec 文件结构里的 `BootScene.ts` 相应取消。

- [ ] **Step 1: 让 tsconfig 认识 Vite 的环境变量类型**

把 `tsconfig.json` 的 `types` 一行改成：

```json
    "types": ["node", "vite/client"],
```

- [ ] **Step 2: 写 `client/index.html`**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>巴郡东郊 · 横版联机 Demo</title>
    <style>
      html, body { margin: 0; height: 100%; background: #14161c; overflow: hidden;
        font-family: "PingFang SC", "Microsoft YaHei", sans-serif; color: #e6e6ea; }
      #game { width: 100vw; height: 100vh; }
      #join { position: fixed; inset: 0; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 16px; background: #14161c; z-index: 10; }
      #join h1 { margin: 0; font-size: 22px; font-weight: 600; }
      #join input[type="text"] { width: 240px; padding: 8px 10px; font-size: 16px;
        border: 1px solid #3a3f4b; border-radius: 6px; background: #1e2129; color: #e6e6ea; }
      #classes { display: flex; gap: 10px; }
      #classes label { padding: 10px 14px; border: 1px solid #3a3f4b; border-radius: 6px;
        cursor: pointer; background: #1e2129; }
      #classes input { margin-right: 6px; }
      #join button { padding: 9px 28px; font-size: 16px; border: 0; border-radius: 6px;
        background: #4f9dff; color: #0b0d12; cursor: pointer; }
      #join-error { min-height: 20px; margin: 0; color: #ff6b6b; font-size: 13px; }
      #hint { font-size: 12px; color: #8b90a0; line-height: 1.8; text-align: center; }
    </style>
  </head>
  <body>
    <div id="game"></div>
    <form id="join">
      <h1>巴郡东郊</h1>
      <input id="nickname" type="text" placeholder="输入昵称" maxlength="12" autocomplete="off" />
      <div id="classes">
        <label><input type="radio" name="cls" value="jianshi" checked />剑侍</label>
        <label><input type="radio" name="cls" value="haojie" />豪杰</label>
        <label><input type="radio" name="cls" value="yinyangshi" />阴阳士</label>
        <label><input type="radio" name="cls" value="xianshushi" />仙术士</label>
      </div>
      <p id="join-error"></p>
      <button type="submit">进入游戏</button>
      <p id="hint">
        ← → 移动　空格 跳跃　A 普攻　S 技能<br />
        D 金创药　C 拾取　F2 背包　Enter 聊天
      </p>
    </form>
    <script type="module" src="./main.ts"></script>
  </body>
</html>
```

- [ ] **Step 3: 写 `client/input/Keys.ts`**

```ts
import type { Input } from '../../shared/types'

/** 键位照搬《QQ三国》官方设定，见 spec 第 8 节 */
export const KEY = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'Space',
  attack: 'KeyA',
  skill: 'KeyS',
  useMedicine: 'KeyD',
  pickup: 'KeyC',
  bag: 'F2',
  chat: 'Enter',
  cancel: 'Escape',
} as const

/** 这些键按下时必须阻止浏览器默认行为（方向键/空格滚动页面，F2 保留位） */
const PREVENT = new Set<string>([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'F2',
])

export class Keys {
  private held = new Set<string>()
  private pressed = new Set<string>()
  /** 聊天输入激活时，除 Enter/Escape 外所有游戏按键失效 */
  chatActive = false

  private onDown = (e: KeyboardEvent): void => {
    if (PREVENT.has(e.code)) e.preventDefault()
    if (this.chatActive && e.code !== KEY.chat && e.code !== KEY.cancel) return
    if (!this.held.has(e.code)) this.pressed.add(e.code)
    this.held.add(e.code)
  }

  private onUp = (e: KeyboardEvent): void => {
    if (PREVENT.has(e.code)) e.preventDefault()
    this.held.delete(e.code)
  }

  private onBlur = (): void => {
    this.held.clear()
  }

  attach(): void {
    window.addEventListener('keydown', this.onDown)
    window.addEventListener('keyup', this.onUp)
    window.addEventListener('blur', this.onBlur)
  }

  detach(): void {
    window.removeEventListener('keydown', this.onDown)
    window.removeEventListener('keyup', this.onUp)
    window.removeEventListener('blur', this.onBlur)
  }

  /** 采样当前持续按住的移动/攻击键 */
  sample(): Omit<Input, 'seq'> {
    if (this.chatActive) {
      return { left: false, right: false, jump: false, attack: false, skill: false }
    }
    return {
      left: this.held.has(KEY.left),
      right: this.held.has(KEY.right),
      jump: this.held.has(KEY.jump),
      attack: this.held.has(KEY.attack),
      skill: this.held.has(KEY.skill),
    }
  }

  /** 取一次「本帧刚按下」的边沿，取走即清除 */
  consumePress(code: string): boolean {
    if (!this.pressed.has(code)) return false
    this.pressed.delete(code)
    return true
  }

  clearPresses(): void {
    this.pressed.clear()
  }
}
```

- [ ] **Step 4: 写 `client/net/Connection.ts`**

```ts
import type { ClassId } from '../../shared/types'
import type { ClientMsg, ServerMsg } from '../../shared/protocol'

export interface JoinArgs {
  nickname: string
  cls: ClassId
  token?: string
}

export interface ConnHandlers {
  onWelcome(msg: Extract<ServerMsg, { t: 'welcome' }>): void
  onSnapshot(msg: Extract<ServerMsg, { t: 'snapshot' }>): void
  onChat(msg: Extract<ServerMsg, { t: 'chat' }>): void
  onEvent(msg: Extract<ServerMsg, { t: 'event' }>): void
  onError(msg: Extract<ServerMsg, { t: 'error' }>): void
  onClose(): void
}

export function serverUrl(): string {
  if (import.meta.env.DEV) return 'ws://localhost:3000'
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${proto}://${location.host}`
}

export class Connection {
  private ws: WebSocket | null = null

  constructor(private url: string, private handlers: ConnHandlers) {}

  open(join: JoinArgs): void {
    const ws = new WebSocket(this.url)
    this.ws = ws
    ws.addEventListener('open', () => {
      this.send({ t: 'join', nickname: join.nickname, cls: join.cls, ...(join.token ? { token: join.token } : {}) })
    })
    ws.addEventListener('message', (e) => {
      let msg: ServerMsg
      try {
        msg = JSON.parse(String(e.data)) as ServerMsg
      } catch {
        return
      }
      switch (msg.t) {
        case 'welcome': this.handlers.onWelcome(msg); break
        case 'snapshot': this.handlers.onSnapshot(msg); break
        case 'chat': this.handlers.onChat(msg); break
        case 'event': this.handlers.onEvent(msg); break
        case 'error': this.handlers.onError(msg); break
      }
    })
    ws.addEventListener('close', () => this.handlers.onClose())
  }

  send(msg: ClientMsg): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg))
    }
  }

  close(): void {
    this.ws?.close()
    this.ws = null
  }
}
```

- [ ] **Step 5: 写 `client/render/Sprites.ts`**

```ts
import Phaser from 'phaser'
import type { MapDef } from '../../shared/map'

/**
 * 渲染层与逻辑层的唯一接缝。
 * Task 19 接入 CC0 素材时只改这个文件，GameScene 与 shared 一行不动。
 */

export function drawPlatforms(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics()
  g.fillStyle(0x39404f, 1)
  for (const pl of map.platforms) g.fillRect(pl.x, pl.y, pl.w, pl.h)
  g.setDepth(-10)
}

export function makeBody(
  scene: Phaser.Scene, w: number, h: number, tint: number,
): Phaser.GameObjects.Rectangle {
  const r = scene.add.rectangle(0, 0, w, h, tint)
  r.setOrigin(0, 0)
  return r
}

export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, { fontSize: '13px', color: '#dfe3ec' })
    .setOrigin(0.5, 1)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number,
): void {
  const w = g.getData('w') as number
  g.clear()
  g.fillStyle(0x000000, 0.55)
  g.fillRect(x, y, w, 4)
  g.fillStyle(ratio > 0.3 ? 0x5ad46a : 0xe05252, 1)
  g.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), 4)
}
```

- [ ] **Step 6: 写 `client/scenes/GameScene.ts`**

```ts
import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import {
  INPUT_SEND_MS, INTERP_DELAY_MS, PLAYER_H, PLAYER_W, SIM_DT, VIEW_H, VIEW_W,
} from '../../shared/constants'
import { BAJUN_EAST } from '../../shared/map'
import type { PlayerNet, ServerMsg } from '../../shared/protocol'
import type { ClassId, Input, PlayerState } from '../../shared/types'
import { Keys } from '../input/Keys'
import { Connection, serverUrl } from '../net/Connection'
import { Interpolator } from '../net/Interpolator'
import { Reconciler } from '../net/Reconciler'
import { drawHpBar, drawPlatforms, makeBody, makeHpBar, makeLabel } from '../render/Sprites'

interface SceneData {
  nickname: string
  cls: ClassId
}

interface RemoteView {
  body: Phaser.GameObjects.Rectangle
  label: Phaser.GameObjects.Text
  bar: Phaser.GameObjects.Graphics
}

const SMOOTH_MS = 100
const DRIFT_SNAP_PX = 2

export class GameScene extends Phaser.Scene {
  private nickname = ''
  private cls: ClassId = 'jianshi'
  private myId = ''

  private keys = new Keys()
  private conn!: Connection
  private recon = new Reconciler()
  private interp = new Interpolator<PlayerNet>()

  private acc = 0
  private seq = 0
  private outbox: Input[] = []
  private lastSendAt = 0
  /** true 表示本地状态尚未建立（首次进入或刚重连），下一个快照用来重建 */
  private needsResync = true

  private offsetX = 0
  private offsetY = 0
  private offsetLeftMs = 0

  private myBody!: Phaser.GameObjects.Rectangle
  private myLabel!: Phaser.GameObjects.Text
  private myBar!: Phaser.GameObjects.Graphics
  private remotes = new Map<string, RemoteView>()
  private statusText!: Phaser.GameObjects.Text

  constructor() {
    super('game')
  }

  init(data: SceneData): void {
    this.nickname = data.nickname
    this.cls = data.cls
  }

  create(): void {
    const map = BAJUN_EAST
    this.cameras.main.setBounds(0, 0, map.width, map.height)
    this.physics?.world?.setBounds?.(0, 0, map.width, map.height)
    drawPlatforms(this, map)

    this.myBody = makeBody(this, PLAYER_W, PLAYER_H, CLASSES[this.cls].tint)
    this.myLabel = makeLabel(this, this.nickname)
    this.myBar = makeHpBar(this, PLAYER_W)

    this.statusText = this.add
      .text(12, 12, '连接中…', { fontSize: '13px', color: '#8b90a0' })
      .setScrollFactor(0)
      .setDepth(100)

    this.keys.attach()

    this.conn = new Connection(serverUrl(), {
      onWelcome: (m) => {
        this.myId = m.playerId
        localStorage.setItem('sg_token', m.token)
        this.statusText.setText(`${CLASSES[this.cls].name} · ${this.nickname}`)
      },
      onSnapshot: (m) => this.applySnapshot(m),
      onChat: () => {},   // Task 14 实现
      onEvent: () => {},  // Task 12/13 实现
      onError: (m) => this.statusText.setText(`错误：${m.message}`),
      onClose: () => this.statusText.setText('连接断开，请刷新页面'),
    })

    const token = localStorage.getItem('sg_token') ?? undefined
    this.conn.open({ nickname: this.nickname, cls: this.cls, token })

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.keys.detach()
      this.conn.close()
    })
  }

  private applySnapshot(m: Extract<ServerMsg, { t: 'snapshot' }>): void {
    const mine = m.players.find((p) => p.id === this.myId)
    if (!mine) return

    if (this.needsResync) {
      this.recon.init(this.netToState(mine, m.self))
      this.needsResync = false
    } else {
      const prevX = this.recon.local.x
      const prevY = this.recon.local.y
      const drift = this.recon.reconcile(mine, m.self, m.ackSeq, BAJUN_EAST)
      if (drift > DRIFT_SNAP_PX) {
        // 大幅纠偏：视觉位置先留在原处，再用 100ms 平滑追上，避免可见瞬移
        this.offsetX = prevX - this.recon.local.x
        this.offsetY = prevY - this.recon.local.y
        this.offsetLeftMs = SMOOTH_MS
      }
    }

    this.interp.push(performance.now(), m.players.filter((p) => p.id !== this.myId))
  }

  private netToState(net: PlayerNet, self: Extract<ServerMsg, { t: 'snapshot' }>['self']): PlayerState {
    return {
      id: net.id, nickname: net.nickname, cls: net.cls,
      x: net.x, y: net.y, vx: net.vx, vy: net.vy,
      facing: net.facing, onGround: false,
      hp: net.hp, maxHp: net.maxHp, atk: CLASSES[net.cls].atk,
      level: net.level, exp: self.exp, wuzhu: self.wuzhu,
      hasSkill: self.hasSkill, inventory: self.inventory,
      attackCd: self.attackCd, skillCd: self.skillCd,
      stun: net.stun, slow: net.slow, castRemain: self.castRemain,
      respawn: 0, dead: net.dead, anim: net.anim,
    }
  }

  update(time: number, delta: number): void {
    if (this.needsResync) return

    // 固定步长采样：与服务器的 SIM_DT 逐位一致，是预测能收敛的前提
    this.acc += delta / 1000
    let guard = 0
    while (this.acc >= SIM_DT && guard < 8) {
      const input: Input = { seq: this.seq++, ...this.keys.sample() }
      this.recon.predict(input, BAJUN_EAST)
      this.outbox.push(input)
      this.acc -= SIM_DT
      guard++
    }
    if (guard >= 8) this.acc = 0 // 页面切走后回来，丢弃积压而不是暴冲

    if (time - this.lastSendAt >= INPUT_SEND_MS && this.outbox.length > 0) {
      this.conn.send({ t: 'input', inputs: this.outbox })
      this.outbox = []
      this.lastSendAt = time
    }

    this.keys.clearPresses()
    this.renderSelf(delta)
    this.renderRemotes()
  }

  private renderSelf(delta: number): void {
    const p = this.recon.local
    if (this.offsetLeftMs > 0) {
      this.offsetLeftMs = Math.max(0, this.offsetLeftMs - delta)
      const k = this.offsetLeftMs / SMOOTH_MS
      this.offsetX *= k
      this.offsetY *= k
    } else {
      this.offsetX = 0
      this.offsetY = 0
    }

    const x = p.x + this.offsetX
    const y = p.y + this.offsetY
    this.myBody.setPosition(x, y)
    this.myLabel.setPosition(x + PLAYER_W / 2, y - 8)
    drawHpBar(this.myBar, x, y - 6, p.hp / p.maxHp)
    this.cameras.main.centerOn(x + PLAYER_W / 2, VIEW_H / 2)
  }

  private renderRemotes(): void {
    const items = this.interp.sample(performance.now() - INTERP_DELAY_MS)
    const seen = new Set<string>()

    for (const net of items) {
      seen.add(net.id)
      let view = this.remotes.get(net.id)
      if (!view) {
        view = {
          body: makeBody(this, PLAYER_W, PLAYER_H, CLASSES[net.cls].tint),
          label: makeLabel(this, net.nickname),
          bar: makeHpBar(this, PLAYER_W),
        }
        this.remotes.set(net.id, view)
      }
      view.body.setPosition(net.x, net.y)
      view.body.setAlpha(net.dead ? 0.3 : 1)
      view.label.setPosition(net.x + PLAYER_W / 2, net.y - 8)
      drawHpBar(view.bar, net.x, net.y - 6, net.hp / net.maxHp)
    }

    for (const [id, view] of this.remotes) {
      if (seen.has(id)) continue
      view.body.destroy()
      view.label.destroy()
      view.bar.destroy()
      this.remotes.delete(id)
    }
  }
}
```

- [ ] **Step 7: 写 `client/main.ts`**

```ts
import Phaser from 'phaser'
import { VIEW_H, VIEW_W } from '../shared/constants'
import { validNickname } from '../shared/protocol'
import { isClassId } from '../shared/classes'
import type { ClassId } from '../shared/types'
import { GameScene } from './scenes/GameScene'

const form = document.getElementById('join') as HTMLFormElement
const nickInput = document.getElementById('nickname') as HTMLInputElement
const errorEl = document.getElementById('join-error') as HTMLParagraphElement

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const nickname = nickInput.value.trim()
  if (!validNickname(nickname)) {
    errorEl.textContent = '昵称须为 1~12 位中文、字母、数字或下划线'
    return
  }
  const cls = String(new FormData(form).get('cls') ?? '')
  if (!isClassId(cls)) {
    errorEl.textContent = '请选择职业'
    return
  }
  form.hidden = true
  start(nickname, cls)
})

function start(nickname: string, cls: ClassId): void {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: VIEW_W,
    height: VIEW_H,
    backgroundColor: '#232838',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [],
  })
  game.scene.add('game', GameScene, true, { nickname, cls })
}
```

- [ ] **Step 8: 两个终端分别起服务端与客户端**

```bash
# 终端 1
npm run dev:server
# 终端 2
npm run dev:client
```

Expected: 终端 1 打印 `巴郡东郊已开服：http://localhost:3000`，终端 2 打印 Vite 的 `http://localhost:5173/`

- [ ] **Step 9: 手动验收 —— 两个窗口看见彼此**

1. 浏览器打开两个窗口，都访问 `http://localhost:5173`
2. 窗口 A 昵称填「赵子龙」选剑侍，窗口 B 填「张翼德」选豪杰，分别进入
3. 在 A 里按住 → 跑动

Expected:
- A 里自己的蓝色方块**立刻**跟着按键动，没有可感延迟（这是预测生效的标志）
- B 里能看到「赵子龙」的方块在移动，落后约 100ms 且移动平滑不跳变
- 豪杰的方块是橙色且比剑侍略慢（180 vs 220 px/s）
- 空格能跳，方块落回平台顶部
- 方向键和空格不会让页面滚动
- 关掉窗口 B，A 里「张翼德」的方块消失

- [ ] **Step 10: 提交**

```bash
npm run typecheck
npm test
git add -A
git commit -m "feat: 客户端骨架，色块渲染的可联机画面"
```

---

### Task 9: 怪物配置、AI 与刷新

**Files:**
- Create: `shared/mobs.ts`, `server/spawner.ts`
- Modify: `shared/sim.ts`（新增 `stepMob`）、`server/loop.ts`（跑怪 AI、快照带上怪）、`server/index.ts`（开服时铺怪）、`client/scenes/GameScene.ts`（渲染怪）
- Test: `tests/sim.mob.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `types.ts`、Task 2 的 `map.ts`/`sim.ts`
- Produces:
  - `shared/mobs.ts`：`interface DropEntry { itemId, chance, min?, max? }`、`interface MobConfig { type, name, level, maxHp, atk, speed, exp, senseRange, attackRange, attackCd, drops }`、`export const MOBS: Record<MobType, MobConfig>`、`interface SpawnPoint`、`export const MOB_SPAWNS: SpawnPoint[]`
  - `shared/sim.ts`：`export type MobAction = { type: 'attack' }`、`export function stepMob(m: MobState, dt: number, map: MapDef, target: { x: number; y: number } | null): MobAction[]`
  - `server/spawner.ts`：`export function spawnAllMobs(room: Room): void`、`export function newMob(sp: SpawnPoint): MobState`

- [ ] **Step 1: 写失败的测试**

`tests/sim.mob.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { stepMob } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { SIM_DT, MOB_COUNT, MOB_RESPAWN_S } from '../shared/constants'
import { newMob } from '../server/spawner'
import type { MobState } from '../shared/types'

function mk(type: MobState['type'] = 'zhuyeqing', over: Partial<MobState> = {}): MobState {
  const sp = MOB_SPAWNS.find((s) => s.type === type)!
  return { ...newMob(sp), ...over }
}

function run(m: MobState, target: { x: number; y: number } | null, steps: number) {
  const acts = []
  for (let i = 0; i < steps; i++) acts.push(...stepMob(m, SIM_DT, BAJUN_EAST, target))
  return acts
}

describe('怪物配置', () => {
  it('三种怪的数值与 spec 一致', () => {
    expect([MOBS.zhuyeqing.name, MOBS.zhuyeqing.level, MOBS.zhuyeqing.maxHp, MOBS.zhuyeqing.atk, MOBS.zhuyeqing.speed, MOBS.zhuyeqing.exp])
      .toEqual(['竹叶青', 1, 40, 5, 60, 20])
    expect([MOBS.xiaomihou.name, MOBS.xiaomihou.level, MOBS.xiaomihou.maxHp, MOBS.xiaomihou.atk, MOBS.xiaomihou.speed, MOBS.xiaomihou.exp])
      .toEqual(['小猕猴', 2, 60, 7, 90, 35])
    expect([MOBS.hongdiao.name, MOBS.hongdiao.level, MOBS.hongdiao.maxHp, MOBS.hongdiao.atk, MOBS.hongdiao.speed, MOBS.hongdiao.exp])
      .toEqual(['红貂', 3, 80, 9, 110, 50])
  })

  it('刷新点正好 8 个，且三种怪都有', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
    const types = new Set(MOB_SPAWNS.map((s) => s.type))
    expect(types).toEqual(new Set(['zhuyeqing', 'xiaomihou', 'hongdiao']))
  })

  it('每种怪的掉落表里五铢必掉，秘籍概率 5%', () => {
    for (const cfg of Object.values(MOBS)) {
      const wuzhu = cfg.drops.find((d) => d.itemId === 'wuzhu')!
      expect(wuzhu.chance).toBe(1)
      expect(wuzhu.min).toBeGreaterThan(0)
      for (const d of cfg.drops) {
        if (d.itemId.startsWith('mj_')) expect(d.chance).toBe(0.05)
      }
    }
  })

  it('三种怪的秘籍加起来覆盖 4 个职业', () => {
    const manuals = new Set(
      Object.values(MOBS).flatMap((c) => c.drops.filter((d) => d.itemId.startsWith('mj_')).map((d) => d.itemId)),
    )
    expect(manuals).toEqual(new Set([
      'mj_zhenyuanruti', 'mj_jiandangbahuang', 'mj_bawangfu', 'mj_kuangyanyong',
    ]))
  })
})

describe('stepMob 巡逻', () => {
  it('无目标时在巡逻区间内来回走，不越界', () => {
    const m = mk('zhuyeqing')
    for (let i = 0; i < 3000; i++) {
      stepMob(m, SIM_DT, BAJUN_EAST, null)
      expect(m.x).toBeGreaterThanOrEqual(m.patrolMin - 2)
      expect(m.x).toBeLessThanOrEqual(m.patrolMax + 2)
    }
  })

  it('走到巡逻边界会掉头', () => {
    const m = mk('zhuyeqing')
    m.x = m.patrolMax
    m.facing = 1
    run(m, null, 5)
    expect(m.facing).toBe(-1)
  })
})

describe('stepMob 追击与攻击', () => {
  it('玩家进入感知范围时朝玩家移动', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 150, y: m.y }
    const x0 = m.x
    run(m, target, 10)
    expect(m.x).toBeGreaterThan(x0)
    expect(m.facing).toBe(1)
  })

  it('玩家在感知范围外时不追', () => {
    const m = mk('zhuyeqing')
    const far = { x: m.x + 900, y: m.y }
    const x0 = m.x
    run(m, far, 3)
    expect(Math.abs(m.x - x0)).toBeLessThan(6)
  })

  it('进入攻击距离后产生 attack 动作并进入 CD', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 20, y: m.y }
    const acts = run(m, target, 1)
    expect(acts).toEqual([{ type: 'attack' }])
    expect(m.attackCd).toBeGreaterThan(0)
  })

  it('CD 未走完不会连续出手', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 20, y: m.y }
    run(m, target, 1)
    expect(run(m, target, 2)).toEqual([])
  })

  it('昏迷时既不移动也不攻击', () => {
    const m = mk('zhuyeqing', { stun: 1 })
    const target = { x: m.x + 20, y: m.y }
    const x0 = m.x
    expect(run(m, target, 5)).toEqual([])
    expect(m.x).toBeCloseTo(x0, 5)
  })

  it('减速时速度减半', () => {
    const a = mk('hongdiao')
    const b = mk('hongdiao', { slow: 1 })
    const t = { x: a.x + 150, y: a.y }
    run(a, t, 1)
    run(b, { x: b.x + 150, y: b.y }, 1)
    const spawnX = MOB_SPAWNS.find((s) => s.type === 'hongdiao')!.x
    expect(b.x - spawnX).toBeCloseTo((a.x - spawnX) * 0.5, 4)
  })
})

describe('stepMob 死亡与重生', () => {
  it('死亡后倒计时走完在原刷新点满血复活', () => {
    const m = mk('xiaomihou')
    m.x = m.patrolMax
    m.dead = true
    m.hp = 0
    m.respawn = MOB_RESPAWN_S
    m.lastHitBy = 'p1'

    for (let i = 0; i < Math.ceil(MOB_RESPAWN_S / SIM_DT) + 2; i++) {
      stepMob(m, SIM_DT, BAJUN_EAST, null)
    }
    expect(m.dead).toBe(false)
    expect(m.hp).toBe(m.maxHp)
    expect(m.x).toBe(m.spawnX)
    expect(m.lastHitBy).toBeNull()
  })

  it('死亡期间不动不攻击', () => {
    const m = mk('zhuyeqing', { dead: true, hp: 0, respawn: MOB_RESPAWN_S })
    const x0 = m.x
    expect(run(m, { x: m.x + 10, y: m.y }, 5)).toEqual([])
    expect(m.x).toBe(x0)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/sim.mob.test.ts`
Expected: FAIL —— `Failed to resolve import "../shared/mobs"`

- [ ] **Step 3: 写 `shared/mobs.ts`**

```ts
import { MOB_H, VIEW_H } from './constants'
import type { ItemId, MobType } from './types'

export interface DropEntry {
  itemId: ItemId
  chance: number
  min?: number
  max?: number
}

export interface MobConfig {
  type: MobType
  name: string
  level: number
  maxHp: number
  atk: number
  speed: number
  exp: number
  senseRange: number
  attackRange: number
  attackCd: number
  drops: DropEntry[]
}

/**
 * 三种怪与掉落全部取自《QQ三国》巴郡东郊。
 * 秘籍的掉落归属是 demo 重排过的（见 spec 第 15 节第 2 条），
 * 其中只有「红貂掉狂炎涌秘籍」与原作一致。
 */
export const MOBS: Record<MobType, MobConfig> = {
  zhuyeqing: {
    type: 'zhuyeqing', name: '竹叶青', level: 1,
    maxHp: 40, atk: 5, speed: 60, exp: 20,
    senseRange: 200, attackRange: 44, attackCd: 1.4,
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 10, max: 20 },
      { itemId: 'jinchuangyao', chance: 0.3 },
      { itemId: 'xiaoducang', chance: 0.4 },
      { itemId: 'qingshedan', chance: 0.15 },
      { itemId: 'mj_zhenyuanruti', chance: 0.05 },
    ],
  },
  xiaomihou: {
    type: 'xiaomihou', name: '小猕猴', level: 2,
    maxHp: 60, atk: 7, speed: 90, exp: 35,
    senseRange: 200, attackRange: 44, attackCd: 1.2,
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 15, max: 30 },
      { itemId: 'dongwupi', chance: 0.4 },
      { itemId: 'huichengfu', chance: 0.2 },
      { itemId: 'mj_jiandangbahuang', chance: 0.05 },
      { itemId: 'mj_bawangfu', chance: 0.05 },
    ],
  },
  hongdiao: {
    type: 'hongdiao', name: '红貂', level: 3,
    maxHp: 80, atk: 9, speed: 110, exp: 50,
    senseRange: 200, attackRange: 44, attackCd: 1.1,
    drops: [
      { itemId: 'wuzhu', chance: 1, min: 20, max: 40 },
      { itemId: 'dongwupi', chance: 0.3 },
      { itemId: 'diaopi', chance: 0.2 },
      { itemId: 'jinchuangyao', chance: 0.3 },
      { itemId: 'mj_kuangyanyong', chance: 0.05 },
    ],
  },
}

export interface SpawnPoint {
  id: string
  type: MobType
  x: number
  y: number
  patrolMin: number
  patrolMax: number
}

const GROUND_TOP = VIEW_H - 80 - MOB_H

/** 8 个固定刷新点，沿主地面从左到右铺开，等级由低到高 */
export const MOB_SPAWNS: SpawnPoint[] = [
  { id: 'm1', type: 'zhuyeqing', x: 350, y: GROUND_TOP, patrolMin: 300, patrolMax: 480 },
  { id: 'm2', type: 'zhuyeqing', x: 620, y: GROUND_TOP, patrolMin: 560, patrolMax: 740 },
  { id: 'm3', type: 'xiaomihou', x: 900, y: GROUND_TOP, patrolMin: 840, patrolMax: 1020 },
  { id: 'm4', type: 'zhuyeqing', x: 1250, y: GROUND_TOP, patrolMin: 1180, patrolMax: 1400 },
  { id: 'm5', type: 'xiaomihou', x: 1600, y: GROUND_TOP, patrolMin: 1520, patrolMax: 1760 },
  { id: 'm6', type: 'hongdiao', x: 1950, y: GROUND_TOP, patrolMin: 1880, patrolMax: 2100 },
  { id: 'm7', type: 'xiaomihou', x: 2300, y: GROUND_TOP, patrolMin: 2220, patrolMax: 2450 },
  { id: 'm8', type: 'hongdiao', x: 2700, y: GROUND_TOP, patrolMin: 2600, patrolMax: 2850 },
]
```

- [ ] **Step 4: 在 `shared/sim.ts` 末尾追加 `stepMob`**

先在文件顶部的 import 区补上：

```ts
import { GRAVITY, MAX_FALL_SPEED, MOB_H, MOB_W, PLAYER_W, PLAYER_H, SLOW_FACTOR } from './constants'
import { MOBS } from './mobs'
import type { Input, MobState, PlayerState, SimAction } from './types'
```

（`PLAYER_W`/`PLAYER_H` 原本已在，`MOB_W`/`MOB_H`/`MOBS`/`MobState` 是新增的。）

然后在文件末尾追加：

```ts
export type MobAction = { type: 'attack' }

/**
 * 怪物一个模拟子步。极简 AI：
 * 巡逻区间内来回走 → 玩家进 senseRange 就追 → 进 attackRange 就按 CD 出手。
 * 与 stepPlayer 一样是纯函数，不碰随机与时钟。
 */
export function stepMob(
  m: MobState,
  dt: number,
  map: MapDef,
  target: { x: number; y: number } | null,
): MobAction[] {
  const actions: MobAction[] = []
  const cfg = MOBS[m.type]

  m.attackCd = tickDown(m.attackCd, dt)
  m.stun = tickDown(m.stun, dt)
  m.slow = tickDown(m.slow, dt)

  if (m.dead) {
    m.respawn = tickDown(m.respawn, dt)
    m.vx = 0
    m.vy = 0
    m.anim = 'dead'
    if (m.respawn === 0) {
      m.dead = false
      m.hp = m.maxHp
      m.x = m.spawnX
      m.y = m.spawnY
      m.facing = 1
      m.lastHitBy = null
      m.anim = 'idle'
    }
    return actions
  }

  if (m.stun > 0) {
    m.vx = 0
    m.vy = Math.min(m.vy + GRAVITY * dt, MAX_FALL_SPEED)
    m.onGround = moveAndCollide(m, MOB_W, MOB_H, dt, map)
    return actions
  }

  const speed = cfg.speed * (m.slow > 0 ? SLOW_FACTOR : 1)
  const dx = target ? target.x - m.x : 0
  const chasing = target !== null && Math.abs(dx) <= cfg.senseRange

  if (chasing) {
    if (Math.abs(dx) <= cfg.attackRange) {
      m.vx = 0
      m.anim = 'idle'
      if (m.attackCd === 0) {
        m.attackCd = cfg.attackCd
        m.anim = 'attack'
        actions.push({ type: 'attack' })
      }
    } else {
      const dir = dx > 0 ? 1 : -1
      m.vx = dir * speed
      m.facing = dir
      m.anim = 'run'
    }
  } else {
    if (m.x <= m.patrolMin) m.facing = 1
    else if (m.x >= m.patrolMax) m.facing = -1
    m.vx = m.facing * speed * 0.6
    m.anim = 'run'
  }

  m.vy = Math.min(m.vy + GRAVITY * dt, MAX_FALL_SPEED)
  m.onGround = moveAndCollide(m, MOB_W, MOB_H, dt, map)

  if (!chasing) {
    if (m.x < m.patrolMin) { m.x = m.patrolMin; m.facing = 1 }
    if (m.x > m.patrolMax) { m.x = m.patrolMax; m.facing = -1 }
  }

  return actions
}
```

- [ ] **Step 5: 写 `server/spawner.ts`**

```ts
import { MOBS, MOB_SPAWNS, type SpawnPoint } from '../shared/mobs'
import type { MobState } from '../shared/types'
import type { Room } from './room'

export function newMob(sp: SpawnPoint): MobState {
  const cfg = MOBS[sp.type]
  return {
    id: sp.id,
    type: sp.type,
    x: sp.x,
    y: sp.y,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    attackCd: 0,
    stun: 0,
    slow: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
    spawnX: sp.x,
    spawnY: sp.y,
    patrolMin: sp.patrolMin,
    patrolMax: sp.patrolMax,
    lastHitBy: null,
  }
}

export function spawnAllMobs(room: Room): void {
  for (const sp of MOB_SPAWNS) room.mobs.set(sp.id, newMob(sp))
}
```

- [ ] **Step 6: 在 `server/loop.ts` 里跑怪 AI 并加进快照**

在 import 区补：

```ts
import { PLAYER_H, PLAYER_W } from '../shared/constants'
import { stepMob } from '../shared/sim'
import type { MobNet } from '../shared/protocol'
import type { MobState } from '../shared/types'
```

新增两个函数：

```ts
/** 取水平方向最近的活着的玩家 */
function nearestPlayer(room: Room, m: MobState): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null
  let bestD = Infinity
  for (const p of room.players.values()) {
    if (p.dead) continue
    const d = Math.abs(p.x + PLAYER_W / 2 - m.x)
    if (d < bestD) {
      bestD = d
      best = { x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H / 2 }
    }
  }
  return best
}

function stepMobs(room: Room): void {
  for (const m of room.mobs.values()) {
    const target = nearestPlayer(room, m)
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      stepMob(m, SIM_DT, room.map, target)
      // Task 10 起在这里消费返回的 MobAction，结算怪对玩家的伤害
    }
  }
}

function mobNet(m: MobState): MobNet {
  return {
    id: m.id, type: m.type,
    x: Math.round(m.x * 100) / 100,
    y: Math.round(m.y * 100) / 100,
    facing: m.facing, hp: m.hp, maxHp: m.maxHp,
    anim: m.anim, dead: m.dead,
  }
}
```

在 `buildSnapshot` 里把 `mobs: []` 改成：

```ts
    mobs: [...room.mobs.values()].map(mobNet),
```

在 `runTick` 的 `applyInputs(room)` 之后插入一行：

```ts
  stepMobs(room)
```

- [ ] **Step 7: 开服时铺怪**

`server/index.ts` 里 `const room = new Room()` 之后加一行，并补 import：

```ts
import { spawnAllMobs } from './spawner'
// ...
  const room = new Room()
  spawnAllMobs(room)
```

- [ ] **Step 8: 客户端渲染怪物**

`client/scenes/GameScene.ts`：

import 区补：

```ts
import { MOB_H, MOB_W } from '../../shared/constants'
import { MOBS } from '../../shared/mobs'
import type { MobNet } from '../../shared/protocol'
```

字段区补：

```ts
  private mobInterp = new Interpolator<MobNet>()
  private mobViews = new Map<string, RemoteView>()
```

`applySnapshot` 末尾补：

```ts
    this.mobInterp.push(performance.now(), m.mobs)
```

`update` 里 `this.renderRemotes()` 之后补：

```ts
    this.renderMobs()
```

新增方法：

```ts
  private renderMobs(): void {
    const items = this.mobInterp.sample(performance.now() - INTERP_DELAY_MS)
    const seen = new Set<string>()

    for (const net of items) {
      if (net.dead) continue
      seen.add(net.id)
      let view = this.mobViews.get(net.id)
      if (!view) {
        view = {
          body: makeBody(this, MOB_W, MOB_H, 0xc4574a),
          label: makeLabel(this, MOBS[net.type].name),
          bar: makeHpBar(this, MOB_W),
        }
        this.mobViews.set(net.id, view)
      }
      view.body.setPosition(net.x, net.y)
      view.label.setPosition(net.x + MOB_W / 2, net.y - 8)
      drawHpBar(view.bar, net.x, net.y - 6, net.hp / net.maxHp)
    }

    for (const [id, view] of this.mobViews) {
      if (seen.has(id)) continue
      view.body.destroy()
      view.label.destroy()
      view.bar.destroy()
      this.mobViews.delete(id)
    }
  }
```

- [ ] **Step 9: 运行测试确认通过**

Run: `npm test`
Expected: PASS，全部测试文件绿

- [ ] **Step 10: 手动验收**

Run: `npm run dev:server` 与 `npm run dev:client`，浏览器进入游戏

Expected: 地图上出现 8 只红色方块，各自在小范围来回走；走近其中一只，它会转向朝你靠过来；走远它回去继续巡逻

- [ ] **Step 11: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 竹叶青/小猕猴/红貂三种怪的配置、AI 与刷新"
```

---

### Task 10: 近战判定与伤害结算 —— Phase 1 完成

**Files:**
- Create: `shared/combat.ts`, `server/combatResolve.ts`
- Modify: `server/loop.ts`（消费 `SimAction` 与 `MobAction`）、`client/scenes/GameScene.ts`（伤害飘字）
- Test: `tests/combat.test.ts`, `tests/server.combat.test.ts`

**Interfaces:**
- Consumes: Task 3 的 `AttackSpec`、Task 9 的 `MOBS`
- Produces:
  - `shared/combat.ts`：`interface Box { x, y, w, h }`、`boxesOverlap(a, b)`、`circleHitsBox(cx, cy, r, b)`、`playerBox(p)`、`mobBox(m)`、`meleeBoxOf(x, y, facing, spec)`
  - `server/combatResolve.ts`：`export function resolvePlayerAction(room: Room, p: PlayerState, which: 'attack' | 'skill'): void`、`export function resolveMobAttack(room: Room, m: MobState): void`、`export function killMob(room: Room, m: MobState, killerId: string | null): void`

- [ ] **Step 1: 写失败的几何测试**

`tests/combat.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { boxesOverlap, circleHitsBox, playerBox, mobBox, meleeBoxOf } from '../shared/combat'
import { CLASSES } from '../shared/classes'
import { PLAYER_W, PLAYER_H, MOB_W, MOB_H } from '../shared/constants'

describe('boxesOverlap', () => {
  it('相交返回 true', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true)
  })
  it('相离返回 false', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 0, w: 10, h: 10 })).toBe(false)
  })
  it('恰好贴边不算相交', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false)
  })
})

describe('circleHitsBox', () => {
  it('圆心在盒内命中', () => {
    expect(circleHitsBox(5, 5, 1, { x: 0, y: 0, w: 10, h: 10 })).toBe(true)
  })
  it('圆边缘擦到盒角命中', () => {
    expect(circleHitsBox(-1, -1, 2, { x: 0, y: 0, w: 10, h: 10 })).toBe(true)
  })
  it('圆完全在外不命中', () => {
    expect(circleHitsBox(-10, -10, 2, { x: 0, y: 0, w: 10, h: 10 })).toBe(false)
  })
})

describe('meleeBoxOf', () => {
  const spec = CLASSES.jianshi.attack
  it('朝右时命中盒在身体右侧', () => {
    if (spec.kind !== 'melee_box') throw new Error('剑侍普攻应为 melee_box')
    const b = meleeBoxOf(100, 200, 1, spec)
    expect(b.x).toBeGreaterThan(100)
    expect(b.w).toBe(spec.width)
    expect(b.h).toBe(spec.height)
  })
  it('朝左时命中盒在身体左侧', () => {
    if (spec.kind !== 'melee_box') throw new Error('剑侍普攻应为 melee_box')
    const b = meleeBoxOf(100, 200, -1, spec)
    expect(b.x + b.w).toBeLessThan(100 + PLAYER_W)
  })
  it('豪杰的命中盒比剑侍宽', () => {
    const j = CLASSES.jianshi.attack
    const h = CLASSES.haojie.attack
    if (j.kind !== 'melee_box' || h.kind !== 'melee_box') throw new Error('应为 melee_box')
    expect(meleeBoxOf(0, 0, 1, h).w).toBeGreaterThan(meleeBoxOf(0, 0, 1, j).w)
  })
})

describe('实体包围盒', () => {
  it('玩家包围盒尺寸正确', () => {
    const b = playerBox({ x: 10, y: 20 })
    expect(b).toEqual({ x: 10, y: 20, w: PLAYER_W, h: PLAYER_H })
  })
  it('怪包围盒尺寸正确', () => {
    expect(mobBox({ x: 1, y: 2 })).toEqual({ x: 1, y: 2, w: MOB_W, h: MOB_H })
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/combat.test.ts`
Expected: FAIL —— `Failed to resolve import "../shared/combat"`

- [ ] **Step 3: 写 `shared/combat.ts`**

```ts
import { MOB_H, MOB_W, PLAYER_H, PLAYER_W } from './constants'
import type { AttackSpec } from './classes'
import type { Facing } from './types'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function circleHitsBox(cx: number, cy: number, r: number, b: Box): boolean {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w))
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h))
  const dx = cx - nx
  const dy = cy - ny
  return dx * dx + dy * dy <= r * r
}

export function playerBox(p: { x: number; y: number }): Box {
  return { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
}

export function mobBox(m: { x: number; y: number }): Box {
  return { x: m.x, y: m.y, w: MOB_W, h: MOB_H }
}

/** 朝向前方的近战命中盒，垂直方向以身体中心对齐 */
export function meleeBoxOf(
  x: number, y: number, facing: Facing,
  spec: Extract<AttackSpec, { kind: 'melee_box' }>,
): Box {
  const cx = x + PLAYER_W / 2
  const cy = y + PLAYER_H / 2
  const left = facing === 1 ? cx + spec.offsetX - spec.width / 2 : cx - spec.offsetX - spec.width / 2
  return { x: left, y: cy - spec.height / 2, w: spec.width, h: spec.height }
}
```

- [ ] **Step 4: 写失败的服务端战斗测试**

`tests/server.combat.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { newMob } from '../server/spawner'
import { resolvePlayerAction, resolveMobAttack } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, damageOf } from '../shared/classes'
import { MOB_RESPAWN_S } from '../shared/constants'
import type { ClientCtx } from '../server/room'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: 'jianshi' | 'haojie' = 'jianshi') {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  const sp = MOB_SPAWNS[0]
  const m = newMob(sp)
  room.mobs.set(m.id, m)
  return { room, p, m }
}

describe('玩家近战命中怪', () => {
  it('怪在命中盒内时扣血，伤害等于 atk × 倍率', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    const spec = CLASSES.jianshi.attack
    if (spec.kind !== 'melee_box') throw new Error('应为 melee_box')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
  })

  it('朝向相反时打不到', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    p.facing = -1
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('距离太远打不到', () => {
    const { room, p, m } = setup()
    p.x = m.x - 400
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('命中会产生 damage 事件并记录最后一击者', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    resolvePlayerAction(room, p, 'attack')
    expect(m.lastHitBy).toBe('p1')
    expect(room.events.some((e) => e.type === 'damage' && e.targetId === m.id)).toBe(true)
  })

  it('打到 0 血则怪死亡，进入重生倒计时并广播 death 事件', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y - 6
    for (let i = 0; i < 20 && !m.dead; i++) resolvePlayerAction(room, p, 'attack')
    expect(m.dead).toBe(true)
    expect(m.hp).toBe(0)
    expect(m.respawn).toBe(MOB_RESPAWN_S)
    expect(room.events.some((e) => e.type === 'death' && e.id === m.id)).toBe(true)
  })

  it('已死的怪不会被再次命中', () => {
    const { room, p, m } = setup()
    m.dead = true
    m.hp = 0
    p.x = m.x - 30
    resolvePlayerAction(room, p, 'attack')
    expect(room.events.filter((e) => e.type === 'damage')).toHaveLength(0)
  })
})

describe('怪攻击玩家', () => {
  it('玩家在攻击范围内时扣血', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.y = m.y - 6
    const hp0 = p.hp
    resolveMobAttack(room, m)
    expect(p.hp).toBe(hp0 - MOBS[m.type].atk)
  })

  it('玩家太远时不扣血', () => {
    const { room, p, m } = setup()
    p.x = m.x - 500
    const hp0 = p.hp
    resolveMobAttack(room, m)
    expect(p.hp).toBe(hp0)
  })

  it('玩家血量归零则死亡并进入复活倒计时', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.y = m.y - 6
    p.hp = 3
    resolveMobAttack(room, m)
    expect(p.dead).toBe(true)
    expect(p.hp).toBe(0)
    expect(p.respawn).toBeGreaterThan(0)
  })

  it('已死的玩家不会被继续攻击', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.dead = true
    p.hp = 0
    resolveMobAttack(room, m)
    expect(room.events.filter((e) => e.type === 'damage')).toHaveLength(0)
  })
})
```

- [ ] **Step 5: 写 `server/combatResolve.ts`**

```ts
import { CLASSES, damageOf, type AttackSpec } from '../shared/classes'
import { MOB_RESPAWN_S, PLAYER_H, PLAYER_RESPAWN_S, PLAYER_W } from '../shared/constants'
import { boxesOverlap, meleeBoxOf, mobBox, playerBox } from '../shared/combat'
import { MOBS } from '../shared/mobs'
import type { MobState, PlayerState } from '../shared/types'
import type { Room } from './room'

function hurtMob(room: Room, m: MobState, amount: number, byId: string): void {
  if (m.dead) return
  m.hp = Math.max(0, m.hp - amount)
  m.lastHitBy = byId
  room.events.push({
    type: 'damage', targetKind: 'mob', targetId: m.id,
    amount, x: m.x, y: m.y,
  })
  if (m.hp === 0) killMob(room, m, byId)
}

export function killMob(room: Room, m: MobState, killerId: string | null): void {
  m.dead = true
  m.hp = 0
  m.respawn = MOB_RESPAWN_S
  m.anim = 'dead'
  m.lastHitBy = killerId
  room.events.push({ type: 'death', kind: 'mob', id: m.id })
  // Task 12 在这里结算经验，Task 14 在这里生成掉落
}

function hurtPlayer(room: Room, p: PlayerState, amount: number): void {
  if (p.dead) return
  p.hp = Math.max(0, p.hp - amount)
  room.events.push({
    type: 'damage', targetKind: 'player', targetId: p.id,
    amount, x: p.x, y: p.y,
  })
  if (p.hp === 0) {
    p.dead = true
    p.respawn = PLAYER_RESPAWN_S
    p.anim = 'dead'
    room.events.push({ type: 'death', kind: 'player', id: p.id })
  }
}

/** 结算玩家的一次出招。本任务只实现 melee_box，其余原型见 Task 11 */
export function resolvePlayerAction(room: Room, p: PlayerState, which: 'attack' | 'skill'): void {
  if (p.dead) return
  const cfg = CLASSES[p.cls]
  const spec: AttackSpec = which === 'attack' ? cfg.attack : cfg.skill
  if (spec.kind !== 'melee_box') return

  const box = meleeBoxOf(p.x, p.y, p.facing, spec)
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!boxesOverlap(box, mobBox(m))) continue
    if (spec.stun) m.stun = spec.stun
    hurtMob(room, m, dmg, p.id)
  }
}

export function resolveMobAttack(room: Room, m: MobState): void {
  if (m.dead) return
  const cfg = MOBS[m.type]
  const reach = {
    x: m.facing === 1 ? m.x : m.x - cfg.attackRange,
    y: m.y - 8,
    w: cfg.attackRange + 20,
    h: 52,
  }
  for (const p of room.players.values()) {
    if (p.dead) continue
    if (!boxesOverlap(reach, playerBox(p))) continue
    hurtPlayer(room, p, cfg.atk)
  }
}
```

- [ ] **Step 6: 在 `server/loop.ts` 里消费动作**

import 区补：

```ts
import { resolveMobAttack, resolvePlayerAction } from './combatResolve'
```

`applyInputs` 里那句 `stepPlayer(...)` 改成：

```ts
      const actions = stepPlayer(p, input, SIM_DT, room.map, cfg.speed, cfg.attackCd, cfg.skillCd, cast)
      for (const a of actions) {
        if (a.type === 'attack') resolvePlayerAction(room, p, 'attack')
        else if (a.type === 'skill' || a.type === 'castDone') resolvePlayerAction(room, p, 'skill')
      }
```

`stepMobs` 里那句 `stepMob(...)` 改成：

```ts
      const acts = stepMob(m, SIM_DT, room.map, target)
      for (const _ of acts) resolveMobAttack(room, m)
```

- [ ] **Step 7: 客户端显示伤害飘字**

`client/scenes/GameScene.ts` 的 `onEvent` 处理器改成：

```ts
      onEvent: (m) => this.showEvent(m.ev),
```

新增方法：

```ts
  private showEvent(ev: import('../../shared/protocol').GameEvent): void {
    if (ev.type === 'damage') {
      this.floatText(ev.x, ev.y, `-${ev.amount}`, ev.targetKind === 'player' ? '#ff7a7a' : '#ffe27a')
    }
  }

  private floatText(x: number, y: number, text: string, color: string): void {
    const t = this.add.text(x, y, text, { fontSize: '15px', color }).setOrigin(0.5, 1).setDepth(50)
    this.tweens.add({
      targets: t, y: y - 34, alpha: 0, duration: 700,
      onComplete: () => t.destroy(),
    })
  }
```

- [ ] **Step 8: 运行全部测试**

Run: `npm test`
Expected: PASS

- [ ] **Step 9: Phase 1 手动验收**

起服务端与客户端，两个浏览器窗口进入游戏。逐条确认：

1. 两个窗口能看见对方实时走动、跳跃，远端移动平滑不跳变
2. 本地按键无可感延迟
3. 走到竹叶青旁边按 **A**，怪掉血、头顶飘出黄色伤害数字
4. 连续砍到怪死亡，怪消失，10 秒后在原刷新点满血重生
5. 站着不动被怪打，自己掉血、飘红色数字，血条变短
6. 另一个窗口能同步看到怪掉血和怪死亡

- [ ] **Step 10: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 近战判定与伤害结算，Phase 1 联机核心跑通"
```

---

### Task 11: 其余四种判定原型与弹丸

**Files:**
- Modify: `shared/sim.ts`（新增 `stepProjectile`）、`server/room.ts`（弹丸 id 计数器）、`server/combatResolve.ts`（补全 5 种原型）、`server/loop.ts`（弹丸步进与快照）、`client/scenes/GameScene.ts`（弹丸渲染、治疗飘字）
- Test: `tests/server.skills.test.ts`

**Interfaces:**
- Consumes: Task 10 的 `combat.ts`、`combatResolve.ts`
- Produces:
  - `shared/sim.ts`：`export function stepProjectile(pr: ProjectileState, dt: number, map: MapDef): boolean`（返回 `false` 表示应销毁）
  - `server/room.ts`：`Room.nextProjId(): string`
  - `server/combatResolve.ts`：`resolvePlayerAction` 支持全部 5 种原型；新增 `export function stepProjectiles(room: Room): void`

- [ ] **Step 1: 写失败的测试**

`tests/server.skills.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { resolvePlayerAction, stepProjectiles } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, damageOf } from '../shared/classes'
import { PLAYER_W } from '../shared/constants'
import type { ClassId } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: ClassId, mobIndex = 0) {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  p.hasSkill = true
  const m = newMob(MOB_SPAWNS[mobIndex])
  room.mobs.set(m.id, m)
  return { room, p, m }
}

describe('剑侍 剑荡八荒（self_aoe）', () => {
  it('半径内的怪全部受伤并被击退', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y - 6
    resolvePlayerAction(room, p, 'skill')
    const spec = CLASSES.jianshi.skill
    if (spec.kind !== 'self_aoe') throw new Error('应为 self_aoe')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
    expect(Math.abs(m.vx)).toBeGreaterThan(0)
  })

  it('不看朝向，身后的怪也打得到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x + 40
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('半径外打不到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 400
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('阴阳士 炽炎袭（projectile）', () => {
  it('普攻生成一颗朝向前方的弹丸', () => {
    const { room, p } = setup('yinyangshi')
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    expect(room.projectiles.size).toBe(1)
    const pr = [...room.projectiles.values()][0]
    expect(pr.kind).toBe('chiyanxi')
    expect(pr.vx).toBeGreaterThan(0)
    expect(pr.ownerId).toBe('p1')
  })

  it('弹丸飞到怪身上造成伤害并消失', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 120
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')

    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)

    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('弹丸超过射程自行消失，不造成伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 2000
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    for (let i = 0; i < 200 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('仙术士 寒冰刺（projectile + 减速）', () => {
  it('命中后给怪挂上 1.5 秒减速', () => {
    const { room, p, m } = setup('xianshushi')
    p.x = m.x - 120
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.slow).toBe(1.5)
  })
})

describe('阴阳士 狂炎涌（ground_aoe）', () => {
  it('在身前落点圆形范围内结算伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
  })

  it('落点在身后时打不到身前的怪', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y - 6
    p.facing = -1
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('仙术士 真元入体（ally_area）', () => {
  it('治疗范围内所有玩家，包括自己', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    healer.hp = 40
    const ally = newPlayer('a', 'friend', 'haojie', room.map)
    ally.hp = 30
    ally.x = healer.x + 60
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(ally, ctx('a'))

    resolvePlayerAction(room, healer, 'skill')

    const spec = CLASSES.xianshushi.skill
    if (spec.kind !== 'ally_area') throw new Error('应为 ally_area')
    expect(healer.hp).toBe(40 + spec.heal)
    expect(ally.hp).toBe(30 + spec.heal)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(2)
  })

  it('治疗不会超过上限', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    healer.hp = healer.maxHp - 5
    room.addPlayer(healer, ctx('h'))
    resolvePlayerAction(room, healer, 'skill')
    expect(healer.hp).toBe(healer.maxHp)
  })

  it('范围外的队友不受益', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    const far = newPlayer('f', 'far', 'haojie', room.map)
    far.hp = 30
    far.x = healer.x + 600
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(far, ctx('f'))
    resolvePlayerAction(room, healer, 'skill')
    expect(far.hp).toBe(30)
  })

  it('死亡的玩家不被治疗', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    const corpse = newPlayer('c', 'dead', 'haojie', room.map)
    corpse.hp = 0
    corpse.dead = true
    corpse.x = healer.x + 20
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(corpse, ctx('c'))
    resolvePlayerAction(room, healer, 'skill')
    expect(corpse.hp).toBe(0)
  })
})

describe('豪杰 霸王斧（melee_box + 昏迷）', () => {
  it('命中的怪进入 2 秒昏迷', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'skill')
    expect(m.stun).toBe(2)
  })
})

describe('未学会技能时', () => {
  it('resolvePlayerAction 不结算技能', () => {
    const { room, p, m } = setup('jianshi')
    p.hasSkill = false
    p.x = m.x - 40
    p.y = m.y - 6
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/server.skills.test.ts`
Expected: FAIL —— `stepProjectiles is not exported`

- [ ] **Step 3: 在 `shared/sim.ts` 末尾追加 `stepProjectile`**

import 区补 `ProjectileState`：

```ts
import type { Input, MobState, PlayerState, ProjectileState, SimAction } from './types'
```

文件末尾追加：

```ts
/**
 * 弹丸一个子步。返回 false 表示应销毁（超程或出界）。
 * 命中判定不在这里做——那需要读房间里的怪，属于服务端职责。
 */
export function stepProjectile(pr: ProjectileState, dt: number, map: MapDef): boolean {
  pr.x += pr.vx * dt
  pr.y += pr.vy * dt
  pr.traveled += Math.abs(pr.vx * dt) + Math.abs(pr.vy * dt)
  if (pr.traveled >= pr.maxRange) return false
  if (pr.x < 0 || pr.x > map.width || pr.y < -200 || pr.y > map.height + 200) return false
  for (const pl of map.platforms) {
    if (pr.x > pl.x && pr.x < pl.x + pl.w && pr.y > pl.y && pr.y < pl.y + pl.h) return false
  }
  return true
}
```

- [ ] **Step 4: 给 `server/room.ts` 加弹丸 id 计数器**

在 `class Room` 里加：

```ts
  private projSeq = 0

  nextProjId(): string {
    this.projSeq += 1
    return `pr${this.projSeq}`
  }
```

- [ ] **Step 5: 补全 `server/combatResolve.ts`**

import 区改成：

```ts
import { CLASSES, damageOf, type AttackSpec } from '../shared/classes'
import {
  MOB_RESPAWN_S, PLAYER_H, PLAYER_RESPAWN_S, PLAYER_W, SIM_DT, SUBSTEPS_PER_TICK,
} from '../shared/constants'
import { boxesOverlap, circleHitsBox, meleeBoxOf, mobBox, playerBox } from '../shared/combat'
import { MOBS } from '../shared/mobs'
import { stepProjectile } from '../shared/sim'
import type { MobState, PlayerState, ProjectileState } from '../shared/types'
import type { Room } from './room'
```

把 `resolvePlayerAction` 整个替换成：

```ts
function centerOf(p: PlayerState): { cx: number; cy: number } {
  return { cx: p.x + PLAYER_W / 2, cy: p.y + PLAYER_H / 2 }
}

function applyMelee(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'melee_box' }>): void {
  const box = meleeBoxOf(p.x, p.y, p.facing, spec)
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!boxesOverlap(box, mobBox(m))) continue
    if (spec.stun) m.stun = spec.stun
    hurtMob(room, m, dmg, p.id)
  }
}

function applySelfAoe(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'self_aoe' }>): void {
  const { cx, cy } = centerOf(p)
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circleHitsBox(cx, cy, spec.radius, mobBox(m))) continue
    m.vx = (m.x < cx ? -1 : 1) * spec.knockback
    hurtMob(room, m, dmg, p.id)
  }
}

function spawnProjectile(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'projectile' }>): void {
  const { cx, cy } = centerOf(p)
  const pr: ProjectileState = {
    id: room.nextProjId(),
    kind: spec.proj,
    ownerId: p.id,
    x: cx + p.facing * (PLAYER_W / 2 + 6),
    y: cy,
    vx: p.facing * spec.speed,
    vy: 0,
    radius: spec.radius,
    damage: damageOf(p.atk, spec.dmgMul),
    slowSec: spec.slow ?? 0,
    traveled: 0,
    maxRange: spec.maxRange,
  }
  room.projectiles.set(pr.id, pr)
}

function applyGroundAoe(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ground_aoe' }>): void {
  const { cx, cy } = centerOf(p)
  const landX = Math.max(0, Math.min(room.map.width, cx + p.facing * spec.range))
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circleHitsBox(landX, cy, spec.radius, mobBox(m))) continue
    hurtMob(room, m, dmg, p.id)
  }
}

function applyAllyArea(room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_area' }>): void {
  const { cx, cy } = centerOf(p)
  for (const other of room.players.values()) {
    if (other.dead) continue
    if (!circleHitsBox(cx, cy, spec.radius, playerBox(other))) continue
    const before = other.hp
    other.hp = Math.min(other.maxHp, other.hp + spec.heal)
    room.events.push({
      type: 'heal', targetId: other.id,
      amount: other.hp - before, x: other.x, y: other.y,
    })
  }
}

/** 结算玩家的一次出招，覆盖全部 5 种判定原型 */
export function resolvePlayerAction(room: Room, p: PlayerState, which: 'attack' | 'skill'): void {
  if (p.dead) return
  if (which === 'skill' && !p.hasSkill) return
  const cfg = CLASSES[p.cls]
  const spec: AttackSpec = which === 'attack' ? cfg.attack : cfg.skill

  switch (spec.kind) {
    case 'melee_box': applyMelee(room, p, spec); break
    case 'self_aoe': applySelfAoe(room, p, spec); break
    case 'projectile': spawnProjectile(room, p, spec); break
    case 'ground_aoe': applyGroundAoe(room, p, spec); break
    case 'ally_area': applyAllyArea(room, p, spec); break
  }
}

/** 每 tick 推进全部弹丸并结算命中 */
export function stepProjectiles(room: Room): void {
  for (const pr of [...room.projectiles.values()]) {
    let alive = true
    for (let i = 0; i < SUBSTEPS_PER_TICK && alive; i++) {
      alive = stepProjectile(pr, SIM_DT, room.map)
      if (!alive) break
      for (const m of room.mobs.values()) {
        if (m.dead) continue
        if (!circleHitsBox(pr.x, pr.y, pr.radius, mobBox(m))) continue
        if (pr.slowSec > 0) m.slow = pr.slowSec
        hurtMob(room, m, pr.damage, pr.ownerId)
        alive = false
        break
      }
    }
    if (!alive) room.projectiles.delete(pr.id)
  }
}
```

- [ ] **Step 6: 在 `server/loop.ts` 里推进弹丸并加进快照**

import 区补：

```ts
import { resolveMobAttack, resolvePlayerAction, stepProjectiles } from './combatResolve'
import type { ProjNet } from '../shared/protocol'
```

新增：

```ts
function projNet(pr: import('../shared/types').ProjectileState): ProjNet {
  return {
    id: pr.id, kind: pr.kind,
    x: Math.round(pr.x * 100) / 100,
    y: Math.round(pr.y * 100) / 100,
  }
}
```

`buildSnapshot` 里 `projectiles: []` 改成：

```ts
    projectiles: [...room.projectiles.values()].map(projNet),
```

`runTick` 里 `stepMobs(room)` 之后插入：

```ts
  stepProjectiles(room)
```

- [ ] **Step 7: 客户端渲染弹丸与治疗飘字**

`client/scenes/GameScene.ts`：

字段区补：

```ts
  private projViews = new Map<string, Phaser.GameObjects.Arc>()
  private latestProjectiles: import('../../shared/protocol').ProjNet[] = []
```

`applySnapshot` 末尾补（弹丸速度快、生命短，不做插值，直接用最新帧）：

```ts
    this.latestProjectiles = m.projectiles
```

`update` 末尾补 `this.renderProjectiles()`，新增方法：

```ts
  private renderProjectiles(): void {
    const seen = new Set<string>()
    for (const pr of this.latestProjectiles) {
      seen.add(pr.id)
      let arc = this.projViews.get(pr.id)
      if (!arc) {
        const color = pr.kind === 'chiyanxi' ? 0xff8a3d : 0x7fd8ff
        arc = this.add.circle(pr.x, pr.y, 7, color).setDepth(20)
        this.projViews.set(pr.id, arc)
      }
      arc.setPosition(pr.x, pr.y)
    }
    for (const [id, arc] of this.projViews) {
      if (seen.has(id)) continue
      arc.destroy()
      this.projViews.delete(id)
    }
  }
```

`showEvent` 补一个分支：

```ts
    if (ev.type === 'heal' && ev.amount > 0) {
      this.floatText(ev.x, ev.y, `+${ev.amount}`, '#7bf5a8')
    }
```

- [ ] **Step 8: 运行测试确认通过**

Run: `npm test`
Expected: PASS

- [ ] **Step 9: 临时开技能做手动验收**

技能要靠秘籍解锁（Task 14 实现），此刻还捡不到秘籍。临时在 `server/room.ts` 的 `newPlayer` 里把 `hasSkill: false` 改成 `hasSkill: true`，验收完**改回 false**。

起服务端与客户端，四个职业各开一个窗口，按 S 放技能：

- 剑侍：身周一圈范围伤害，怪被击退
- 豪杰：身前一击，怪定住不动 2 秒
- 阴阳士：先定身蓄气约 0.6 秒，然后前方一段距离炸开
- 仙术士：范围内所有玩家头顶飘绿色 `+60`，别的窗口也看得见自己被奶
- 阴阳士/仙术士按 A：飞出一颗小球，打中怪消失并扣血；寒冰刺打中的怪明显变慢

- [ ] **Step 10: 改回 `hasSkill: false` 并提交**

```bash
npm run typecheck
npm test
git add -A
git commit -m "feat: 补全 self_aoe/projectile/ground_aoe/ally_area 四种判定原型"
```

---

### Task 12: 经验、升级与 HUD

**Files:**
- Create: `client/ui/Hud.ts`
- Modify: `server/combatResolve.ts`（击杀给经验、升级结算）、`client/scenes/GameScene.ts`（挂 HUD、升级提示）
- Test: `tests/server.progress.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `expToNext`、Task 9 的 `MOBS`
- Produces:
  - `server/combatResolve.ts`：`export function grantExp(room: Room, playerId: string, amount: number): void`
  - `client/ui/Hud.ts`：`class Hud`，构造 `(scene: Phaser.Scene, cls: ClassId, nickname: string)`、方法 `update(v: HudView): void`；`interface HudView { hp, maxHp, level, exp, expNext, wuzhu, hasSkill, attackCd, skillCd, castRemain }`

- [ ] **Step 1: 写失败的测试**

`tests/server.progress.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { grantExp, killMob, resolvePlayerAction } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES } from '../shared/classes'
import { LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN, expToNext } from '../shared/constants'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  const m = newMob(MOB_SPAWNS[0])
  room.mobs.set(m.id, m)
  return { room, p, m }
}

describe('经验公式', () => {
  it('升级所需经验 = 100 × 当前等级', () => {
    expect(expToNext(1)).toBe(100)
    expect(expToNext(2)).toBe(200)
    expect(expToNext(7)).toBe(700)
  })
})

describe('击杀给经验', () => {
  it('经验归属最后一击者', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    for (let i = 0; i < 20 && !m.dead; i++) resolvePlayerAction(room, p, 'attack')
    expect(m.dead).toBe(true)
    expect(p.exp).toBe(MOBS[m.type].exp)
  })

  it('没有最后一击者时不给任何人经验', () => {
    const { room, p, m } = setup()
    killMob(room, m, null)
    expect(p.exp).toBe(0)
  })

  it('已离开房间的击杀者不会导致崩溃', () => {
    const { room, m } = setup()
    expect(() => killMob(room, m, '不存在的人')).not.toThrow()
  })
})

describe('升级', () => {
  it('攒够经验升一级，属性提升且回满血', () => {
    const { room, p } = setup()
    const c = CLASSES.jianshi
    p.hp = 10
    grantExp(room, 'p1', 100)

    expect(p.level).toBe(2)
    expect(p.exp).toBe(0)
    expect(p.maxHp).toBe(c.maxHp + LEVELUP_HP_GAIN)
    expect(p.atk).toBe(c.atk + LEVELUP_ATK_GAIN)
    expect(p.hp).toBe(p.maxHp)
    expect(room.events.some((e) => e.type === 'levelup' && e.level === 2)).toBe(true)
  })

  it('一次给足经验可以连升多级', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', 100 + 200 + 300)
    expect(p.level).toBe(4)
    expect(p.exp).toBe(0)
    expect(room.events.filter((e) => e.type === 'levelup')).toHaveLength(3)
  })

  it('经验不够时只累积不升级', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', 99)
    expect(p.level).toBe(1)
    expect(p.exp).toBe(99)
  })

  it('升级后余下的经验保留', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', 130)
    expect(p.level).toBe(2)
    expect(p.exp).toBe(30)
  })

  it('死亡的玩家不获得经验', () => {
    const { room, p } = setup()
    p.dead = true
    grantExp(room, 'p1', 100)
    expect(p.exp).toBe(0)
    expect(p.level).toBe(1)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/server.progress.test.ts`
Expected: FAIL —— `grantExp is not exported`

- [ ] **Step 3: 在 `server/combatResolve.ts` 里实现经验与升级**

import 区补：

```ts
import { LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN, expToNext } from '../shared/constants'
```

新增函数：

```ts
export function grantExp(room: Room, playerId: string, amount: number): void {
  const p = room.players.get(playerId)
  if (!p || p.dead || amount <= 0) return

  p.exp += amount
  while (p.exp >= expToNext(p.level)) {
    p.exp -= expToNext(p.level)
    p.level += 1
    p.maxHp += LEVELUP_HP_GAIN
    p.atk += LEVELUP_ATK_GAIN
    p.hp = p.maxHp
    room.events.push({ type: 'levelup', playerId: p.id, level: p.level })
  }
}
```

`killMob` 里那行注释 `// Task 13 在这里结算经验…` 替换成：

```ts
  if (killerId) grantExp(room, killerId, MOBS[m.type].exp)
```

- [ ] **Step 4: 写 `client/ui/Hud.ts`**

```ts
import Phaser from 'phaser'
import { CLASSES, castTimeOf } from '../../shared/classes'
import type { ClassId } from '../../shared/types'

export interface HudView {
  hp: number
  maxHp: number
  level: number
  exp: number
  expNext: number
  wuzhu: number
  hasSkill: boolean
  attackCd: number
  skillCd: number
  castRemain: number
}

const BAR_W = 200
const X = 14

export class Hud {
  private readonly cls: ClassId
  private readonly nickname: string
  private readonly castTime: number

  private title: Phaser.GameObjects.Text
  private bars: Phaser.GameObjects.Graphics
  private hpText: Phaser.GameObjects.Text
  private expText: Phaser.GameObjects.Text
  private wuzhuText: Phaser.GameObjects.Text
  private attackKey: Phaser.GameObjects.Text
  private skillKey: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene, cls: ClassId, nickname: string) {
    this.cls = cls
    this.nickname = nickname
    this.castTime = castTimeOf(cls)

    const text = (x: number, y: number, size: string, color: string): Phaser.GameObjects.Text =>
      scene.add.text(x, y, '', { fontSize: size, color }).setScrollFactor(0).setDepth(100)

    this.title = text(X, 12, '14px', '#e6e6ea')
    this.bars = scene.add.graphics().setScrollFactor(0).setDepth(100)
    this.hpText = text(X + BAR_W + 10, 32, '12px', '#cfd4e0')
    this.expText = text(X + BAR_W + 10, 50, '12px', '#9aa2b5')
    this.wuzhuText = text(X, 68, '12px', '#e8c86a')
    this.attackKey = text(X, 96, '13px', '#e6e6ea')
    this.skillKey = text(X, 118, '13px', '#e6e6ea')
  }

  update(v: HudView): void {
    const c = CLASSES[this.cls]
    this.title.setText(`${c.name} · ${this.nickname}  Lv.${v.level}`)

    const g = this.bars
    g.clear()

    g.fillStyle(0x000000, 0.5)
    g.fillRect(X, 32, BAR_W, 12)
    g.fillStyle(v.hp / v.maxHp > 0.3 ? 0x5ad46a : 0xe05252, 1)
    g.fillRect(X, 32, BAR_W * Math.max(0, Math.min(1, v.hp / v.maxHp)), 12)

    g.fillStyle(0x000000, 0.5)
    g.fillRect(X, 50, BAR_W, 6)
    g.fillStyle(0x4f9dff, 1)
    g.fillRect(X, 50, BAR_W * Math.min(1, v.exp / v.expNext), 6)

    // 蓄气条：只有阴阳士（狂炎涌，castTime 0.6s）会用到
    if (v.castRemain > 0 && this.castTime > 0) {
      const progress = 1 - v.castRemain / this.castTime
      g.fillStyle(0x000000, 0.5)
      g.fillRect(X, 142, BAR_W, 8)
      g.fillStyle(0xffb03a, 1)
      g.fillRect(X, 142, BAR_W * Math.max(0, Math.min(1, progress)), 8)
    }

    this.hpText.setText(`${v.hp} / ${v.maxHp}`)
    this.expText.setText(`经验 ${v.exp} / ${v.expNext}`)
    this.wuzhuText.setText(`五铢 ${v.wuzhu}`)

    this.attackKey.setText(
      v.attackCd > 0 ? `[A] ${c.attackName}  ${v.attackCd.toFixed(1)}s` : `[A] ${c.attackName}`,
    )
    this.attackKey.setColor(v.attackCd > 0 ? '#7b8095' : '#e6e6ea')

    if (!v.hasSkill) {
      this.skillKey.setText(`[S] ${c.skillName}（未习得，需秘籍）`)
      this.skillKey.setColor('#5b6070')
    } else if (v.skillCd > 0) {
      this.skillKey.setText(`[S] ${c.skillName}  ${v.skillCd.toFixed(1)}s`)
      this.skillKey.setColor('#7b8095')
    } else {
      this.skillKey.setText(`[S] ${c.skillName}`)
      this.skillKey.setColor('#ffd479')
    }
  }
}
```

- [ ] **Step 5: 在 GameScene 里挂 HUD**

import 补 `import { Hud } from '../ui/Hud'`。

字段区补：

```ts
  private hud!: Hud
  private lastSelf: Extract<ServerMsg, { t: 'snapshot' }>['self'] | null = null
```

`create()` 里把原来那句 `this.statusText = ...` 替换成：

```ts
    this.hud = new Hud(this, this.cls, this.nickname)
```

并删掉 `statusText` 字段与所有对它的赋值（`onWelcome` / `onError` / `onClose` 三处），改为：

```ts
      onWelcome: (m) => {
        this.myId = m.playerId
        localStorage.setItem('sg_token', m.token)
      },
      onError: (m) => this.notice(m.message),
      onClose: () => this.notice('连接断开，请刷新页面'),
```

新增一个屏幕居中的提示方法：

```ts
  private notice(text: string): void {
    this.add
      .text(this.scale.width / 2, 90, text, { fontSize: '18px', color: '#ffd479' })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(120)
  }
```

`applySnapshot` 末尾补 `this.lastSelf = m.self`。

`update()` 末尾补：

```ts
    if (this.lastSelf) {
      const p = this.recon.local
      this.hud.update({
        hp: p.hp, maxHp: p.maxHp, level: p.level,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu, hasSkill: this.lastSelf.hasSkill,
        attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
      })
    }
```

`showEvent` 补升级分支：

```ts
    if (ev.type === 'levelup' && ev.playerId === this.myId) {
      this.notice(`升级！Lv.${ev.level}`)
    }
```

- [ ] **Step 6: 运行测试确认通过**

Run: `npm test`
Expected: PASS

- [ ] **Step 7: 手动验收**

杀几只竹叶青（每只 20 经验，5 只升 1 级）

Expected: 左上角血条、等级、经验条实时更新；`[A] 横剑击` 在 CD 中变灰并显示倒计时；`[S] 剑荡八荒（未习得，需秘籍）` 是暗的；升级时屏幕上方弹出「升级！Lv.2」，血条回满且变长

- [ ] **Step 8: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 击杀给经验、升级结算与 HUD"
```

---

### Task 13: 聊天与头顶冒泡

**Files:**
- Create: `client/ui/ChatBox.ts`
- Modify: `client/index.html`（加聊天输入框）、`server/net.ts`（chat 分支）、`client/scenes/GameScene.ts`（气泡渲染）
- Test: `tests/server.chat.test.ts`

**Interfaces:**
- Consumes: Task 4 的 `sanitizeChat`、Task 8 的 `Keys`
- Produces: `client/ui/ChatBox.ts`：`class ChatBox`，构造 `(onSend: (text: string) => void, keys: Keys)`、方法 `open(): void`、`close(): void`、`get isOpen(): boolean`

- [ ] **Step 1: 写失败的测试**

`tests/server.chat.test.ts`：

```ts
import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { startServer, type ServerHandle } from '../server/index'
import type { ServerMsg } from '../shared/protocol'
import { CHAT_MAX_LEN } from '../shared/constants'

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

function connect(port: number): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  return new Promise((res, rej) => {
    ws.once('open', () => res(ws))
    ws.once('error', rej)
  })
}

function waitFor(ws: WebSocket, t: ServerMsg['t'], timeoutMs = 3000): Promise<ServerMsg> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => { ws.off('message', on); rej(new Error(`等待 ${t} 超时`)) }, timeoutMs)
    function on(d: WebSocket.RawData) {
      const m = JSON.parse(d.toString()) as ServerMsg
      if (m.t !== t) return
      clearTimeout(timer)
      ws.off('message', on)
      res(m)
    }
    ws.on('message', on)
  })
}

async function joined(port: number, nickname: string): Promise<WebSocket> {
  const ws = await connect(port)
  ws.send(JSON.stringify({ t: 'join', nickname, cls: 'jianshi' }))
  await waitFor(ws, 'welcome')
  return ws
}

describe('聊天', () => {
  it('一个人发言，所有人都收得到，且带发言者昵称', async () => {
    handle = await startServer(0)
    const a = await joined(handle.port, '甲')
    const b = await joined(handle.port, '乙')

    a.send(JSON.stringify({ t: 'chat', text: '大乔小乔在哪' }))
    const got = await waitFor(b, 'chat')
    if (got.t === 'chat') {
      expect(got.text).toBe('大乔小乔在哪')
      expect(got.nickname).toBe('甲')
    }
  })

  it('超长文本被截断到上限', async () => {
    handle = await startServer(0)
    const a = await joined(handle.port, '甲')
    a.send(JSON.stringify({ t: 'chat', text: '啊'.repeat(300) }))
    const got = await waitFor(a, 'chat')
    if (got.t === 'chat') expect(got.text).toHaveLength(CHAT_MAX_LEN)
  })

  it('2 秒内连发第二条被丢弃', async () => {
    handle = await startServer(0)
    const a = await joined(handle.port, '甲')
    const seen: string[] = []
    a.on('message', (d) => {
      const m = JSON.parse(d.toString()) as ServerMsg
      if (m.t === 'chat') seen.push(m.text)
    })

    a.send(JSON.stringify({ t: 'chat', text: '第一条' }))
    a.send(JSON.stringify({ t: 'chat', text: '第二条' }))
    await new Promise((r) => setTimeout(r, 400))

    expect(seen).toEqual(['第一条'])
  })

  it('冷却过后可以再发', async () => {
    handle = await startServer(0)
    const a = await joined(handle.port, '甲')
    a.send(JSON.stringify({ t: 'chat', text: '第一条' }))
    await waitFor(a, 'chat')
    await new Promise((r) => setTimeout(r, 2100))
    a.send(JSON.stringify({ t: 'chat', text: '第三条' }))
    const got = await waitFor(a, 'chat')
    if (got.t === 'chat') expect(got.text).toBe('第三条')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/server.chat.test.ts`
Expected: FAIL —— 等待 chat 超时（`server/net.ts` 里 chat 分支还是空的）

- [ ] **Step 3: 在 `server/net.ts` 实现 chat 分支**

import 补 `import { CHAT_COOLDOWN_S } from '../shared/constants'`。

把 `case 'chat': break` 替换成：

```ts
      case 'chat': {
        if (c.chatCooldown > 0) return
        c.chatCooldown = CHAT_COOLDOWN_S
        const p = room.players.get(playerId)
        if (!p) return
        // text 已在 parseClientMsg 里做过截断与控制字符清洗
        room.broadcast({ t: 'chat', playerId, nickname: p.nickname, text: msg.text })
        break
      }
```

- [ ] **Step 4: 在 `client/index.html` 里加聊天输入框**

在 `<div id="game"></div>` 之后插入：

```html
    <input id="chat-input" type="text" maxlength="100" autocomplete="off" hidden />
```

并在 `<style>` 里追加：

```css
      #chat-input { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%);
        width: 420px; padding: 8px 10px; font-size: 15px; z-index: 20;
        border: 1px solid #4f9dff; border-radius: 6px; background: #10131a; color: #e6e6ea; }
      #chat-input[hidden] { display: none; }
```

- [ ] **Step 5: 写 `client/ui/ChatBox.ts`**

```ts
import { KEY, type Keys } from '../input/Keys'

/**
 * 聊天输入用原生 <input>，因为 Phaser 的 canvas 内没有真正的文本输入，
 * 中文输入法在 canvas 上无法候选。别人的发言仍走 Phaser Text 渲染成气泡。
 */
export class ChatBox {
  private el: HTMLInputElement

  constructor(private onSend: (text: string) => void, private keys: Keys) {
    this.el = document.getElementById('chat-input') as HTMLInputElement
    this.el.addEventListener('keydown', (e) => {
      e.stopPropagation()
      if (e.key === 'Enter') {
        const text = this.el.value.trim()
        if (text) this.onSend(text)
        this.close()
      } else if (e.key === 'Escape') {
        this.close()
      }
    })
  }

  get isOpen(): boolean {
    return !this.el.hidden
  }

  open(): void {
    this.el.hidden = false
    this.el.value = ''
    this.el.focus()
    this.keys.chatActive = true
  }

  close(): void {
    this.el.hidden = true
    this.el.value = ''
    this.el.blur()
    this.keys.chatActive = false
  }
}
```

- [ ] **Step 6: 在 GameScene 里接上聊天与气泡**

import 补 `import { ChatBox } from '../ui/ChatBox'` 和 `import { KEY } from '../input/Keys'`。

字段区补：

```ts
  private chat!: ChatBox
  private bubbles = new Map<string, { text: Phaser.GameObjects.Text; until: number }>()
```

`create()` 里 `this.keys.attach()` 之后补：

```ts
    this.chat = new ChatBox((text) => this.conn.send({ t: 'chat', text }), this.keys)
```

`onChat` 处理器改成：

```ts
      onChat: (m) => this.showBubble(m.playerId, m.text),
```

`update()` 里在采样输入**之前**插入开聊天的判定：

```ts
    if (!this.chat.isOpen && this.keys.consumePress(KEY.chat)) this.chat.open()
```

新增方法：

```ts
  private showBubble(playerId: string, text: string): void {
    const old = this.bubbles.get(playerId)
    if (old) old.text.destroy()
    // 用 Phaser Text 渲染，文本不经过任何 HTML 插入路径
    const t = this.add
      .text(0, 0, text, {
        fontSize: '13px', color: '#101218',
        backgroundColor: '#e9edf6', padding: { x: 7, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(60)
    this.bubbles.set(playerId, { text: t, until: performance.now() + 5000 })
  }

  private renderBubbles(remotes: PlayerNet[]): void {
    const now = performance.now()
    const posOf = (id: string): { x: number; y: number } | null => {
      if (id === this.myId) {
        const p = this.recon.local
        return { x: p.x + PLAYER_W / 2, y: p.y - 26 }
      }
      const r = remotes.find((e) => e.id === id)
      return r ? { x: r.x + PLAYER_W / 2, y: r.y - 26 } : null
    }

    for (const [id, b] of this.bubbles) {
      const pos = posOf(id)
      if (now > b.until || !pos) {
        b.text.destroy()
        this.bubbles.delete(id)
        continue
      }
      b.text.setPosition(pos.x, pos.y)
    }
  }
```

把 `renderRemotes()` 改成返回本帧采样结果，并在 `update()` 里传给 `renderBubbles`：

```ts
  private renderRemotes(): PlayerNet[] {
    const items = this.interp.sample(performance.now() - INTERP_DELAY_MS)
    // …原有循环体不变…
    return items
  }
```

`update()` 里对应改为：

```ts
    const remotes = this.renderRemotes()
    this.renderMobs()
    this.renderProjectiles()
    this.renderBubbles(remotes)
```

- [ ] **Step 7: 运行测试确认通过**

Run: `npm test`
Expected: PASS

- [ ] **Step 8: 手动验收**

两个窗口进入游戏。窗口 A 按 **Enter**，输入「大乔小乔在哪」，再按 Enter。

Expected:
- 输入框弹出时角色不再响应方向键（打字不会让人乱跑）
- 两个窗口里「甲」的头顶都出现气泡，5 秒后消失
- 按 Esc 能取消输入且不发送
- 2 秒内连发第二条不会出现

- [ ] **Step 9: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 聊天与头顶冒泡"
```

---

### Task 14: 掉落生成、拾取与秘籍解锁

**Files:**
- Create: `server/inventory.ts`
- Modify: `server/spawner.ts`（掉落 roll）、`server/room.ts`（掉落 id 计数器）、`server/combatResolve.ts`（击杀生成掉落）、`server/loop.ts`（掉落过期、快照带掉落）、`server/net.ts`（pickup 分支）、`client/scenes/GameScene.ts`（掉落渲染与 C 拾取）
- Test: `tests/server.drops.test.ts`

**Interfaces:**
- Consumes: Task 9 的 `MOBS`、Task 3 的 `classOfManual`/`ITEMS`
- Produces:
  - `server/spawner.ts`：`export function rollDrops(type: MobType, rand?: () => number): { itemId: ItemId; count: number }[]`
  - `server/room.ts`：`Room.nextDropId(): string`
  - `server/inventory.ts`：`export function addItem(p: PlayerState, itemId: ItemId, count: number): boolean`、`export function countOf(p: PlayerState, itemId: ItemId): number`
  - `server/net.ts`：`pickup` 分支落地

- [ ] **Step 1: 写失败的测试**

`tests/server.drops.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob, rollDrops } from '../server/spawner'
import { killMob } from '../server/combatResolve'
import { addItem, countOf } from '../server/inventory'
import { handlePickup } from '../server/net'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { INVENTORY_SLOTS, DROP_TTL_S, PICKUP_RANGE } from '../shared/constants'
import type { ClassId } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: ClassId = 'jianshi') {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  const m = newMob(MOB_SPAWNS[0])
  room.mobs.set(m.id, m)
  return { room, p, m }
}

describe('rollDrops', () => {
  it('rand 恒为 0 时，所有条目都中', () => {
    const out = rollDrops('zhuyeqing', () => 0)
    const ids = out.map((d) => d.itemId)
    expect(ids).toEqual(MOBS.zhuyeqing.drops.map((d) => d.itemId))
  })

  it('rand 恒为 0.99 时，只有 100% 的五铢中', () => {
    const out = rollDrops('zhuyeqing', () => 0.99)
    expect(out).toHaveLength(1)
    expect(out[0].itemId).toBe('wuzhu')
  })

  it('五铢数量落在配置区间内', () => {
    for (const r of [0, 0.5, 0.999]) {
      const wuzhu = rollDrops('hongdiao', () => r).find((d) => d.itemId === 'wuzhu')!
      expect(wuzhu.count).toBeGreaterThanOrEqual(20)
      expect(wuzhu.count).toBeLessThanOrEqual(40)
    }
  })

  it('非货币物品数量恒为 1', () => {
    for (const d of rollDrops('xiaomihou', () => 0)) {
      if (d.itemId !== 'wuzhu') expect(d.count).toBe(1)
    }
  })
})

describe('击杀生成掉落', () => {
  it('怪死后地上出现掉落物，带 40 秒 ttl', () => {
    const { room, m } = setup()
    killMob(room, m, 'p1', () => 0)
    expect(room.drops.size).toBe(MOBS.zhuyeqing.drops.length)
    for (const d of room.drops.values()) {
      expect(d.ttl).toBe(DROP_TTL_S)
      expect(d.x).toBe(m.x)
    }
    expect(room.events.some((e) => e.type === 'drop')).toBe(true)
  })
})

describe('addItem', () => {
  it('五铢不占背包格，直接进货币', () => {
    const { p } = setup()
    expect(addItem(p, 'wuzhu', 25)).toBe(true)
    expect(p.wuzhu).toBe(25)
    expect(p.inventory).toHaveLength(0)
  })

  it('可堆叠物品合并到同一格', () => {
    const { p } = setup()
    addItem(p, 'jinchuangyao', 1)
    addItem(p, 'jinchuangyao', 2)
    expect(p.inventory).toHaveLength(1)
    expect(countOf(p, 'jinchuangyao')).toBe(3)
  })

  it('背包满时新种类加不进去', () => {
    const { p } = setup()
    const fillers = ['jinchuangyao', 'xiaoducang', 'qingshedan', 'dongwupi',
      'diaopi', 'huichengfu', 'mj_bawangfu', 'mj_kuangyanyong'] as const
    for (const id of fillers) expect(addItem(p, id, 1)).toBe(true)
    expect(p.inventory).toHaveLength(INVENTORY_SLOTS)
    expect(addItem(p, 'mj_zhenyuanruti', 1)).toBe(false)
  })

  it('背包满但物品可堆叠时仍能加', () => {
    const { p } = setup()
    const fillers = ['jinchuangyao', 'xiaoducang', 'qingshedan', 'dongwupi',
      'diaopi', 'huichengfu', 'mj_bawangfu', 'mj_kuangyanyong'] as const
    for (const id of fillers) addItem(p, id, 1)
    expect(addItem(p, 'jinchuangyao', 1)).toBe(true)
    expect(countOf(p, 'jinchuangyao')).toBe(2)
  })
})

describe('拾取', () => {
  function dropAt(room: Room, x: number, itemId: Parameters<typeof addItem>[1], count = 1) {
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId, count, x, y: 100, ttl: DROP_TTL_S })
    return id
  }

  it('范围内可拾取，掉落物消失', () => {
    const { room, p } = setup()
    const id = dropAt(room, p.x + 10, 'jinchuangyao')
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(false)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
  })

  it('超出拾取距离则失败，掉落物留在原地', () => {
    const { room, p } = setup()
    const id = dropAt(room, p.x + PICKUP_RANGE + 200, 'jinchuangyao')
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(true)
    expect(countOf(p, 'jinchuangyao')).toBe(0)
  })

  it('不存在的掉落物 id 不会崩', () => {
    const { room, p } = setup()
    expect(() => handlePickup(room, p.id, '不存在')).not.toThrow()
  })

  it('背包满时拾取失败并收到提示', () => {
    const { room, p } = setup()
    const fillers = ['jinchuangyao', 'xiaoducang', 'qingshedan', 'dongwupi',
      'diaopi', 'huichengfu', 'mj_bawangfu', 'mj_kuangyanyong'] as const
    for (const id of fillers) addItem(p, id, 1)
    const id = dropAt(room, p.x + 10, 'mj_zhenyuanruti')
    handlePickup(room, p.id, id)
    expect(room.drops.has(id)).toBe(true)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('背包已满'))).toBe(true)
  })
})

describe('秘籍解锁技能', () => {
  it('拾取本职业秘籍解锁技能，秘籍被消耗', () => {
    const { room, p } = setup('jianshi')
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId: 'mj_jiandangbahuang', count: 1, x: p.x, y: 100, ttl: DROP_TTL_S })

    handlePickup(room, p.id, id)

    expect(p.hasSkill).toBe(true)
    expect(countOf(p, 'mj_jiandangbahuang')).toBe(0)
    expect(room.events.some((e) => e.type === 'learn' && e.skillName === '剑荡八荒')).toBe(true)
  })

  it('拾取别职业的秘籍进背包但不解锁，并提示', () => {
    const { room, p } = setup('jianshi')
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId: 'mj_kuangyanyong', count: 1, x: p.x, y: 100, ttl: DROP_TTL_S })

    handlePickup(room, p.id, id)

    expect(p.hasSkill).toBe(false)
    expect(countOf(p, 'mj_kuangyanyong')).toBe(1)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('非本职业'))).toBe(true)
  })

  it('已学会技能后再捡到同一本，进背包不重复触发', () => {
    const { room, p } = setup('jianshi')
    p.hasSkill = true
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId: 'mj_jiandangbahuang', count: 1, x: p.x, y: 100, ttl: DROP_TTL_S })

    handlePickup(room, p.id, id)

    expect(countOf(p, 'mj_jiandangbahuang')).toBe(1)
    expect(room.events.filter((e) => e.type === 'learn')).toHaveLength(0)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/server.drops.test.ts`
Expected: FAIL —— `Failed to resolve import "../server/inventory"`

- [ ] **Step 3: 给 `shared/protocol.ts` 的 `GameEvent` 补 drop 事件**

```ts
  | { type: 'drop'; dropId: string; itemId: ItemId; x: number; y: number }
```

- [ ] **Step 4: 给 `server/room.ts` 加掉落 id 计数器**

```ts
  private dropSeq = 0

  nextDropId(): string {
    this.dropSeq += 1
    return `d${this.dropSeq}`
  }
```

- [ ] **Step 5: 写 `server/inventory.ts`**

```ts
import { INVENTORY_SLOTS } from '../shared/constants'
import { ITEMS } from '../shared/items'
import type { ItemId, PlayerState } from '../shared/types'

export function countOf(p: PlayerState, itemId: ItemId): number {
  let n = 0
  for (const s of p.inventory) if (s.itemId === itemId) n += s.count
  return n
}

/**
 * 往背包塞东西。返回 false 表示背包满、没塞进去。
 * 五铢是货币，不占格子。
 */
export function addItem(p: PlayerState, itemId: ItemId, count: number): boolean {
  if (itemId === 'wuzhu') {
    p.wuzhu += count
    return true
  }

  if (ITEMS[itemId].stackable) {
    const slot = p.inventory.find((s) => s.itemId === itemId)
    if (slot) {
      slot.count += count
      return true
    }
  }

  if (p.inventory.length >= INVENTORY_SLOTS) return false
  p.inventory.push({ itemId, count })
  return true
}

/** 从指定格子扣掉 n 个，格子空了就移除。返回是否扣成功 */
export function consumeSlot(p: PlayerState, slot: number, n = 1): boolean {
  const s = p.inventory[slot]
  if (!s || s.count < n) return false
  s.count -= n
  if (s.count === 0) p.inventory.splice(slot, 1)
  return true
}
```

- [ ] **Step 6: 在 `server/spawner.ts` 里实现 `rollDrops`**

import 补：

```ts
import type { ItemId, MobType } from '../shared/types'
```

追加：

```ts
/**
 * 按掉落表 roll 一次。rand 可注入，便于测试；生产环境用 Math.random。
 * 这里用随机是安全的——掉落只在服务端结算，不参与客户端重放。
 */
export function rollDrops(
  type: MobType,
  rand: () => number = Math.random,
): { itemId: ItemId; count: number }[] {
  const out: { itemId: ItemId; count: number }[] = []
  for (const d of MOBS[type].drops) {
    if (rand() >= d.chance) continue
    const min = d.min ?? 1
    const max = d.max ?? min
    const count = min + Math.floor(rand() * (max - min + 1))
    out.push({ itemId: d.itemId, count })
  }
  return out
}
```

- [ ] **Step 7: 击杀时生成掉落**

`server/combatResolve.ts`：import 补

```ts
import { DROP_TTL_S } from '../shared/constants'
import { rollDrops } from './spawner'
```

`killMob` 改成（多一个可注入的 `rand` 参数，默认 `Math.random`）：

```ts
export function killMob(
  room: Room, m: MobState, killerId: string | null, rand: () => number = Math.random,
): void {
  m.dead = true
  m.hp = 0
  m.respawn = MOB_RESPAWN_S
  m.anim = 'dead'
  m.lastHitBy = killerId
  room.events.push({ type: 'death', kind: 'mob', id: m.id })

  if (killerId) grantExp(room, killerId, MOBS[m.type].exp)

  for (const d of rollDrops(m.type, rand)) {
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId: d.itemId, count: d.count, x: m.x, y: m.y, ttl: DROP_TTL_S })
    room.events.push({ type: 'drop', dropId: id, itemId: d.itemId, x: m.x, y: m.y })
  }
}
```

- [ ] **Step 8: 在 `server/net.ts` 实现拾取**

import 补：

```ts
import { PICKUP_RANGE, PLAYER_H, PLAYER_W } from '../shared/constants'
import { CLASSES, classOfManual } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import { addItem } from './inventory'
```

新增导出函数（导出是为了能直接单测，不必绕 WebSocket）：

```ts
export function handlePickup(room: Room, playerId: string, dropId: string): void {
  const p = room.players.get(playerId)
  const d = room.drops.get(dropId)
  if (!p || !d || p.dead) return

  const cx = p.x + PLAYER_W / 2
  const cy = p.y + PLAYER_H / 2
  if (Math.hypot(d.x - cx, d.y - cy) > PICKUP_RANGE) return

  // 本职业秘籍：直接习得并消耗，不占背包
  if (ITEMS[d.itemId].kind === 'manual' && classOfManual(d.itemId) === p.cls && !p.hasSkill) {
    p.hasSkill = true
    room.drops.delete(dropId)
    room.events.push({ type: 'learn', playerId: p.id, skillName: CLASSES[p.cls].skillName })
    return
  }

  if (!addItem(p, d.itemId, d.count)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满' })
    return
  }
  room.drops.delete(dropId)

  if (ITEMS[d.itemId].kind === 'manual' && classOfManual(d.itemId) !== p.cls) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(d.itemId)}非本职业可用`,
    })
  }
}
```

把 `case 'pickup': break` 替换成：

```ts
      case 'pickup':
        handlePickup(room, playerId, msg.dropId)
        break
```

- [ ] **Step 9: 在 `server/loop.ts` 里让掉落过期并进快照**

import 补：

```ts
import { DROP_TTL_S } from '../shared/constants'
import type { DropNet } from '../shared/protocol'
import type { DropState } from '../shared/types'
```

新增：

```ts
function expireDrops(room: Room): void {
  for (const d of [...room.drops.values()]) {
    d.ttl -= TICK_DT
    if (d.ttl <= 0) room.drops.delete(d.id)
  }
}

function dropNet(d: DropState): DropNet {
  return { id: d.id, itemId: d.itemId, count: d.count, x: d.x, y: d.y }
}
```

`buildSnapshot` 里 `drops: []` 改成：

```ts
    drops: [...room.drops.values()].map(dropNet),
```

`runTick` 里 `stepProjectiles(room)` 之后插入：

```ts
  expireDrops(room)
```

- [ ] **Step 10: 客户端渲染掉落物并用 C 拾取**

`client/scenes/GameScene.ts`：

import 补：

```ts
import { PICKUP_RANGE } from '../../shared/constants'
import { itemName } from '../../shared/items'
import type { DropNet } from '../../shared/protocol'
```

字段区补：

```ts
  private latestDrops: DropNet[] = []
  private dropViews = new Map<string, { box: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }>()
```

`applySnapshot` 末尾补 `this.latestDrops = m.drops`。

`update()` 里在采样输入之后补拾取判定：

```ts
    if (this.keys.consumePress(KEY.pickup)) this.tryPickup()
```

`update()` 渲染段补 `this.renderDrops()`。

新增两个方法：

```ts
  private tryPickup(): void {
    const p = this.recon.local
    const cx = p.x + PLAYER_W / 2
    const cy = p.y + PLAYER_H / 2
    let best: DropNet | null = null
    let bestD = PICKUP_RANGE
    for (const d of this.latestDrops) {
      const dist = Math.hypot(d.x - cx, d.y - cy)
      if (dist <= bestD) {
        bestD = dist
        best = d
      }
    }
    if (best) this.conn.send({ t: 'pickup', dropId: best.id })
  }

  private renderDrops(): void {
    const seen = new Set<string>()
    for (const d of this.latestDrops) {
      seen.add(d.id)
      let view = this.dropViews.get(d.id)
      if (!view) {
        const box = this.add.rectangle(0, 0, 14, 14, d.itemId === 'wuzhu' ? 0xe8c86a : 0xa9d6ff)
          .setOrigin(0.5, 1).setDepth(15)
        const label = this.add.text(0, 0, itemName(d.itemId), { fontSize: '11px', color: '#cbd3e6' })
          .setOrigin(0.5, 1).setDepth(15)
        view = { box, label }
        this.dropViews.set(d.id, view)
      }
      view.box.setPosition(d.x + 18, d.y + 36)
      view.label.setPosition(d.x + 18, d.y + 20)
    }
    for (const [id, view] of this.dropViews) {
      if (seen.has(id)) continue
      view.box.destroy()
      view.label.destroy()
      this.dropViews.delete(id)
    }
  }
```

`showEvent` 补两个分支：

```ts
    if (ev.type === 'learn' && ev.playerId === this.myId) {
      this.notice(`习得招式：${ev.skillName}`)
    }
    if (ev.type === 'notice' && ev.playerId === this.myId) {
      this.notice(ev.text)
    }
```

- [ ] **Step 11: 运行测试确认通过**

Run: `npm test`
Expected: PASS

- [ ] **Step 12: 手动验收**

选剑侍，砍死几只小猕猴（剑荡八荒秘籍 5% 掉率，多刷几只）

Expected:
- 怪死后地上出现金黄小方块「五铢」和其它掉落名
- 走近按 **C**，掉落物消失，左上角五铢数上涨
- 捡到「剑荡八荒秘籍」时弹出「习得招式：剑荡八荒」，HUD 上 `[S]` 从暗灰变金色，按 S 能放技能
- 捡到「狂炎涌秘籍」时提示「狂炎涌秘籍非本职业可用」，进背包但技能不亮
- 不去捡的掉落物 40 秒后自行消失

- [ ] **Step 13: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 掉落生成、C 键拾取与秘籍解锁技能"
```

---

### Task 15: 背包面板与金创药

**Files:**
- Create: `client/ui/Inventory.ts`
- Modify: `server/net.ts`（useItem 分支）、`client/scenes/GameScene.ts`（F2 开关、D 用药）
- Test: `tests/server.useitem.test.ts`

**Interfaces:**
- Consumes: Task 14 的 `server/inventory.ts`
- Produces:
  - `server/net.ts`：`export function handleUseItem(room: Room, playerId: string, slot: number): void`
  - `client/ui/Inventory.ts`：`class InventoryPanel`，构造 `(scene: Phaser.Scene)`、方法 `toggle(): void`、`update(slots: InventorySlot[], wuzhu: number): void`、`get isOpen(): boolean`

- [ ] **Step 1: 写失败的测试**

`tests/server.useitem.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleUseItem } from '../server/net'
import { addItem, countOf } from '../server/inventory'
import { JINCHUANGYAO_HEAL } from '../shared/constants'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  return { room, p }
}

describe('使用金创药', () => {
  it('回血 100 并消耗一个', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 2)
    p.hp = 20
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(20 + JINCHUANGYAO_HEAL)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
    expect(room.events.some((e) => e.type === 'heal' && e.targetId === 'p1')).toBe(true)
  })

  it('回血不超过上限', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.hp = p.maxHp - 10
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(p.maxHp)
  })

  it('用完最后一个后格子消失', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.hp = 10
    handleUseItem(room, 'p1', 0)
    expect(p.inventory).toHaveLength(0)
  })

  it('材料类物品用不了，不被消耗', () => {
    const { room, p } = setup()
    addItem(p, 'dongwupi', 1)
    p.hp = 10
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(10)
    expect(countOf(p, 'dongwupi')).toBe(1)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('不能使用'))).toBe(true)
  })

  it('秘籍用不了', () => {
    const { room, p } = setup()
    addItem(p, 'mj_kuangyanyong', 1)
    handleUseItem(room, 'p1', 0)
    expect(countOf(p, 'mj_kuangyanyong')).toBe(1)
  })

  it('空格子、越界格子不会崩', () => {
    const { room, p } = setup()
    expect(() => handleUseItem(room, 'p1', 0)).not.toThrow()
    expect(() => handleUseItem(room, 'p1', 7)).not.toThrow()
  })

  it('死亡时不能用药', () => {
    const { room, p } = setup()
    addItem(p, 'jinchuangyao', 1)
    p.dead = true
    p.hp = 0
    handleUseItem(room, 'p1', 0)
    expect(p.hp).toBe(0)
    expect(countOf(p, 'jinchuangyao')).toBe(1)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/server.useitem.test.ts`
Expected: FAIL —— `handleUseItem is not exported`

- [ ] **Step 3: 在 `server/net.ts` 实现 `handleUseItem`**

import 补：

```ts
import { JINCHUANGYAO_HEAL } from '../shared/constants'
import { consumeSlot } from './inventory'
```

新增：

```ts
export function handleUseItem(room: Room, playerId: string, slot: number): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const s = p.inventory[slot]
  if (!s) return

  if (ITEMS[s.itemId].kind !== 'consumable') {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(s.itemId)}不能使用`,
    })
    return
  }

  if (!consumeSlot(p, slot, 1)) return

  const before = p.hp
  p.hp = Math.min(p.maxHp, p.hp + JINCHUANGYAO_HEAL)
  room.events.push({
    type: 'heal', targetId: p.id,
    amount: p.hp - before, x: p.x, y: p.y,
  })
}
```

把 `case 'useItem': break` 替换成：

```ts
      case 'useItem':
        handleUseItem(room, playerId, msg.slot)
        break
```

- [ ] **Step 4: 写 `client/ui/Inventory.ts`**

```ts
import Phaser from 'phaser'
import { INVENTORY_SLOTS } from '../../shared/constants'
import { itemName } from '../../shared/items'
import type { InventorySlot } from '../../shared/types'

const SLOT_W = 132
const SLOT_H = 26
const PAD = 10

/** F2 呼出的 8 格背包，对应《QQ三国》的物品栏 F2 */
export class InventoryPanel {
  private bg: Phaser.GameObjects.Rectangle
  private title: Phaser.GameObjects.Text
  private rows: Phaser.GameObjects.Text[] = []
  private open = false

  constructor(scene: Phaser.Scene) {
    const w = SLOT_W + PAD * 2
    const h = SLOT_H * INVENTORY_SLOTS + PAD * 2 + 28
    const x = scene.scale.width - w - 16
    const y = 16

    this.bg = scene.add.rectangle(x, y, w, h, 0x11141c, 0.92)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(110)
      .setStrokeStyle(1, 0x3a3f4b)

    this.title = scene.add.text(x + PAD, y + PAD, '', { fontSize: '13px', color: '#e8c86a' })
      .setScrollFactor(0).setDepth(111)

    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      this.rows.push(
        scene.add.text(x + PAD, y + PAD + 28 + i * SLOT_H, '', { fontSize: '12px', color: '#cbd3e6' })
          .setScrollFactor(0).setDepth(111),
      )
    }
    this.setVisible(false)
  }

  get isOpen(): boolean {
    return this.open
  }

  toggle(): void {
    this.open = !this.open
    this.setVisible(this.open)
  }

  private setVisible(v: boolean): void {
    this.bg.setVisible(v)
    this.title.setVisible(v)
    for (const r of this.rows) r.setVisible(v)
  }

  update(slots: InventorySlot[], wuzhu: number): void {
    if (!this.open) return
    this.title.setText(`背包（F2）　五铢 ${wuzhu}`)
    for (let i = 0; i < INVENTORY_SLOTS; i++) {
      const s = slots[i]
      this.rows[i].setText(s ? `${i + 1}. ${itemName(s.itemId)} ×${s.count}` : `${i + 1}. —`)
      this.rows[i].setColor(s ? '#cbd3e6' : '#4d5364')
    }
  }
}
```

- [ ] **Step 5: 在 GameScene 里接上 F2 与 D**

import 补：

```ts
import { InventoryPanel } from '../ui/Inventory'
```

字段区补：

```ts
  private bag!: InventoryPanel
```

`create()` 里补：

```ts
    this.bag = new InventoryPanel(this)
```

`update()` 里在采样输入之后补：

```ts
    if (this.keys.consumePress(KEY.bag)) this.bag.toggle()
    if (this.keys.consumePress(KEY.useMedicine)) this.useMedicine()
```

`update()` 的 HUD 更新块之后补：

```ts
    if (this.lastSelf) this.bag.update(this.lastSelf.inventory, this.lastSelf.wuzhu)
```

新增方法：

```ts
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
```

- [ ] **Step 6: 运行测试确认通过**

Run: `npm test`
Expected: PASS

- [ ] **Step 7: 手动验收**

Expected:
- 按 **F2** 右上角弹出 8 格背包，再按一次收起
- 捡到的动物皮、小毒囊等按名字和数量列在格子里，同种物品堆叠
- 掉血后按 **D**，血条回升 100，背包里金创药数量 −1
- 没有金创药时按 D 提示「没有金创药」
- 对着动物皮那一格没有可用操作（材料不能用）

- [ ] **Step 8: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: F2 背包面板与 D 键金创药"
```

---

### Task 16: SQLite 存档与 token 身份

**Files:**
- Create: `server/persistence.ts`
- Modify: `server/room.ts`（挂 store、脏标记）、`server/net.ts`（join 时读档、断开时写档）、`server/loop.ts`（每 10 秒批量写）、`server/index.ts`（开库、关库）
- Test: `tests/persistence.test.ts`

**Interfaces:**
- Consumes: Task 14 的 `inventory.ts`
- Produces:
  - `server/persistence.ts`：`interface SavedProfile`、`class Store`（`load(token)`、`save(token, profile)`、`close()`）
  - `server/room.ts`：`Room.store: Store | null`、`Room.dirty: Set<string>`、`Room.markDirty(playerId)`
  - `server/index.ts`：`startServer(port?, dbPath?)`

> **身份与安全边界。** `players.id` 存的是 token，token 是持有即身份的凭据，**绝不出现在任何广播里**。快照里的 `player.id` 是每次连接新生成的 UUID，只在本次会话内有效。两者必须分开，否则 token 会随快照发给房间里所有人。
>
> 这套机制不是账号系统：没有密码、没有鉴权，谁拿到 token 谁就是那个角色。Demo 范围内可接受，部署公网前必须替换。

- [ ] **Step 1: 写失败的测试**

`tests/persistence.test.ts`：

```ts
import { describe, it, expect, afterEach } from 'vitest'
import { Store, type SavedProfile } from '../server/persistence'

let store: Store | null = null

afterEach(() => {
  store?.close()
  store = null
})

const PROFILE: SavedProfile = {
  nickname: '赵子龙',
  cls: 'jianshi',
  level: 3,
  exp: 120,
  hp: 88,
  hasSkill: true,
  wuzhu: 456,
  inventory: [
    { itemId: 'jinchuangyao', count: 2 },
    { itemId: 'dongwupi', count: 7 },
  ],
}

describe('Store', () => {
  it('读一个不存在的 token 返回 null', () => {
    store = new Store(':memory:')
    expect(store.load('没见过的token')).toBeNull()
  })

  it('写入后能原样读回', () => {
    store = new Store(':memory:')
    store.save('tok-1', PROFILE)
    expect(store.load('tok-1')).toEqual(PROFILE)
  })

  it('同一 token 二次写入是覆盖而非新增', () => {
    store = new Store(':memory:')
    store.save('tok-1', PROFILE)
    store.save('tok-1', { ...PROFILE, level: 9, wuzhu: 1 })
    const got = store.load('tok-1')!
    expect(got.level).toBe(9)
    expect(got.wuzhu).toBe(1)
  })

  it('不同 token 互不干扰', () => {
    store = new Store(':memory:')
    store.save('a', PROFILE)
    store.save('b', { ...PROFILE, nickname: '张翼德', cls: 'haojie' })
    expect(store.load('a')!.nickname).toBe('赵子龙')
    expect(store.load('b')!.cls).toBe('haojie')
  })

  it('背包为空也能正确往返', () => {
    store = new Store(':memory:')
    store.save('e', { ...PROFILE, inventory: [] })
    expect(store.load('e')!.inventory).toEqual([])
  })

  it('库里的 inventory 字段损坏时按空背包处理，不抛异常', () => {
    store = new Store(':memory:')
    store.save('bad', PROFILE)
    store.rawSetInventoryForTest('bad', '{不是合法JSON')
    expect(store.load('bad')!.inventory).toEqual([])
  })

  it('库里的职业字段非法时返回 null，而不是造出一个坏角色', () => {
    store = new Store(':memory:')
    store.save('bad2', PROFILE)
    store.rawSetClassForTest('bad2', 'youxia')
    expect(store.load('bad2')).toBeNull()
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/persistence.test.ts`
Expected: FAIL —— `Failed to resolve import "../server/persistence"`

- [ ] **Step 3: 写 `server/persistence.ts`**

```ts
import Database from 'better-sqlite3'
import { isClassId } from '../shared/classes'
import { ITEMS } from '../shared/items'
import type { ClassId, InventorySlot, ItemId } from '../shared/types'

export interface SavedProfile {
  nickname: string
  cls: ClassId
  level: number
  exp: number
  hp: number
  hasSkill: boolean
  wuzhu: number
  inventory: InventorySlot[]
}

interface Row {
  nickname: string
  class: string
  level: number
  exp: number
  hp: number
  has_skill: number
  wuzhu: number
  inventory: string
}

/** 库里读出来的 JSON 也当外部输入校验：损坏就退化成空背包，不让坏数据进游戏 */
function parseInventory(raw: string): InventorySlot[] {
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(v)) return []
  const out: InventorySlot[] = []
  for (const item of v) {
    if (typeof item !== 'object' || item === null) continue
    const o = item as Record<string, unknown>
    if (typeof o.itemId !== 'string' || !(o.itemId in ITEMS)) continue
    if (!Number.isInteger(o.count) || (o.count as number) <= 0) continue
    out.push({ itemId: o.itemId as ItemId, count: o.count as number })
  }
  return out
}

export class Store {
  private db: Database.Database
  private selectStmt: Database.Statement
  private upsertStmt: Database.Statement

  constructor(path: string) {
    this.db = new Database(path)
    this.db.pragma('journal_mode = WAL')
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS players (
        id          TEXT PRIMARY KEY,
        nickname    TEXT NOT NULL,
        class       TEXT NOT NULL,
        level       INTEGER NOT NULL DEFAULT 1,
        exp         INTEGER NOT NULL DEFAULT 0,
        hp          INTEGER NOT NULL,
        has_skill   INTEGER NOT NULL DEFAULT 0,
        wuzhu       INTEGER NOT NULL DEFAULT 0,
        inventory   TEXT NOT NULL DEFAULT '[]',
        updated_at  INTEGER NOT NULL
      );
    `)

    // 全部走 prepared statement，不拼接 SQL
    this.selectStmt = this.db.prepare(
      'SELECT nickname, class, level, exp, hp, has_skill, wuzhu, inventory FROM players WHERE id = ?',
    )
    this.upsertStmt = this.db.prepare(`
      INSERT INTO players (id, nickname, class, level, exp, hp, has_skill, wuzhu, inventory, updated_at)
      VALUES (@id, @nickname, @cls, @level, @exp, @hp, @hasSkill, @wuzhu, @inventory, @updatedAt)
      ON CONFLICT(id) DO UPDATE SET
        nickname = excluded.nickname,
        class = excluded.class,
        level = excluded.level,
        exp = excluded.exp,
        hp = excluded.hp,
        has_skill = excluded.has_skill,
        wuzhu = excluded.wuzhu,
        inventory = excluded.inventory,
        updated_at = excluded.updated_at
    `)
  }

  load(token: string): SavedProfile | null {
    const row = this.selectStmt.get(token) as Row | undefined
    if (!row) return null
    if (!isClassId(row.class)) return null
    return {
      nickname: row.nickname,
      cls: row.class,
      level: row.level,
      exp: row.exp,
      hp: row.hp,
      hasSkill: row.has_skill === 1,
      wuzhu: row.wuzhu,
      inventory: parseInventory(row.inventory),
    }
  }

  save(token: string, p: SavedProfile): void {
    this.upsertStmt.run({
      id: token,
      nickname: p.nickname,
      cls: p.cls,
      level: p.level,
      exp: p.exp,
      hp: p.hp,
      hasSkill: p.hasSkill ? 1 : 0,
      wuzhu: p.wuzhu,
      inventory: JSON.stringify(p.inventory),
      updatedAt: Date.now(),
    })
  }

  close(): void {
    this.db.close()
  }

  /** 仅供测试构造损坏数据 */
  rawSetInventoryForTest(token: string, raw: string): void {
    this.db.prepare('UPDATE players SET inventory = ? WHERE id = ?').run(raw, token)
  }

  /** 仅供测试构造损坏数据 */
  rawSetClassForTest(token: string, cls: string): void {
    this.db.prepare('UPDATE players SET class = ? WHERE id = ?').run(cls, token)
  }
}
```

- [ ] **Step 4: 给 Room 挂 store 与脏标记**

`server/room.ts` 里 `class Room` 补：

```ts
  store: Store | null = null
  dirty = new Set<string>()

  markDirty(playerId: string): void {
    this.dirty.add(playerId)
  }
```

import 补 `import type { Store } from './persistence'`。

`removePlayer` 改成先落盘再删：

```ts
  removePlayer(id: string): void {
    this.flushPlayer(id)
    this.players.delete(id)
    this.clients.delete(id)
    this.dirty.delete(id)
  }

  flushPlayer(id: string): void {
    const p = this.players.get(id)
    const c = this.clients.get(id)
    if (!p || !c || !this.store) return
    try {
      this.store.save(c.token, {
        nickname: p.nickname, cls: p.cls, level: p.level, exp: p.exp,
        hp: p.hp, hasSkill: p.hasSkill, wuzhu: p.wuzhu, inventory: p.inventory,
      })
    } catch (err) {
      // 写盘失败不中断游戏，内存状态保留，下个周期重试
      console.error('存档写入失败', err)
    }
  }
```

- [ ] **Step 5: join 时读档**

`server/net.ts` 的 `join` 分支改成：

```ts
    if (msg.t === 'join') {
      if (playerId) return
      if (room.isFull()) {
        reject('ROOM_FULL', '房间已满，最多 20 人')
        return
      }
      const token = msg.token ?? randomUUID()
      const saved = msg.token && room.store ? room.store.load(msg.token) : null

      // 快照里的 id 每次连接重新生成；token 是凭据，绝不进快照
      const id = randomUUID()
      const p = newPlayer(id, msg.nickname, saved?.cls ?? msg.cls, room.map)
      if (saved) {
        p.level = saved.level
        p.exp = saved.exp
        p.maxHp = CLASSES[p.cls].maxHp + (saved.level - 1) * LEVELUP_HP_GAIN
        p.atk = CLASSES[p.cls].atk + (saved.level - 1) * LEVELUP_ATK_GAIN
        p.hp = Math.min(saved.hp, p.maxHp)
        p.hasSkill = saved.hasSkill
        p.wuzhu = saved.wuzhu
        p.inventory = saved.inventory
        if (p.hp <= 0) p.hp = p.maxHp
      }

      room.addPlayer(p, {
        id, token, send,
        inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
        lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
      })
      playerId = id
      send({ t: 'welcome', playerId: id, token, mapId: room.map.id, tickRate: TICK_RATE })

      if (saved && saved.cls !== msg.cls) {
        room.events.push({
          type: 'notice', playerId: id,
          text: `已恢复原有角色：${CLASSES[saved.cls].name}`,
        })
      }
      return
    }
```

import 补：

```ts
import { LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN } from '../shared/constants'
```

- [ ] **Step 6: 每 10 秒批量落盘**

`server/loop.ts` 里新增：

```ts
const SAVE_EVERY_TICKS = 10 * TICK_RATE // 每 10 秒

function flushDirty(room: Room): void {
  if (room.tick % SAVE_EVERY_TICKS !== 0) return
  for (const id of room.dirty) room.flushPlayer(id)
  room.dirty.clear()
}
```

import 补 `TICK_RATE`。

`runTick` 末尾追加 `flushDirty(room)`。

同时在会改变存档内容的地方打脏标记 —— 在 `server/combatResolve.ts` 的 `grantExp` 末尾、`server/net.ts` 的 `handlePickup` 与 `handleUseItem` 末尾各加一行：

```ts
  room.markDirty(p.id)
```

- [ ] **Step 7: 让 `startServer` 开库关库**

`server/index.ts`：

```ts
import { Store } from './persistence'

export async function startServer(port = 3000, dbPath = 'sg.db'): Promise<ServerHandle> {
  // …原有 express / wss / room 创建…
  const room = new Room()
  room.store = new Store(dbPath)
  spawnAllMobs(room)
  // …
```

`close()` 里在 `httpServer.close` 之后补：

```ts
      for (const id of [...room.players.keys()]) room.flushPlayer(id)
      room.store?.close()
```

直接启动那段改成：

```ts
if (invokedDirectly) {
  const port = Number(process.env.PORT ?? 3000)
  const dbPath = process.env.DB_PATH ?? 'sg.db'
  startServer(port, dbPath).then((h) => {
    console.log(`巴郡东郊已开服：http://localhost:${h.port}`)
  })
}
```

**同时把现有集成测试里的 `startServer(0)` 全部改成 `startServer(0, ':memory:')`**，避免测试互相污染磁盘文件：`tests/server.join.test.ts`、`tests/server.chat.test.ts`。

- [ ] **Step 8: 运行全部测试**

Run: `npm test`
Expected: PASS

- [ ] **Step 9: 手动验收**

1. 进游戏，杀怪升到 2 级，捡几个金创药和一些五铢
2. 刷新页面，重新填昵称进入

Expected: 等级、经验、五铢、背包、已学技能全部保留；`sg.db` 文件出现在项目根目录

- [ ] **Step 10: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: SQLite 存档与 token 身份"
```

---

### Task 17: 玩家死亡复活与断线重连

**Files:**
- Modify: `shared/sim.ts`（死亡倒计时走完后复活）、`client/net/Connection.ts`（指数退避重连）、`client/scenes/GameScene.ts`（重连后重建本地状态、死亡遮罩）
- Test: `tests/sim.respawn.test.ts`

**Interfaces:**
- Consumes: Task 2 的 `stepPlayer`、Task 8 的 `Connection`
- Produces: `Connection` 新增 `onReconnecting(attempt: number): void`、`onGiveUp(): void` 两个回调

- [ ] **Step 1: 写失败的测试**

`tests/sim.respawn.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { stepPlayer } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES } from '../shared/classes'
import { PLAYER_RESPAWN_S, SIM_DT } from '../shared/constants'
import type { Input, PlayerState } from '../shared/types'

const NO_INPUT: Input = { seq: 0, left: false, right: false, jump: false, attack: false, skill: false }

function mkDead(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: 1500, y: 300, vx: 0, vy: 0, facing: 1, onGround: false,
    hp: 0, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 40, wuzhu: 300,
    hasSkill: true, inventory: [{ itemId: 'jinchuangyao', count: 2 }],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: PLAYER_RESPAWN_S, dead: true, anim: 'dead',
  }
}

function run(p: PlayerState, steps: number, input: Partial<Input> = {}) {
  const c = CLASSES.jianshi
  const full = { ...NO_INPUT, ...input }
  for (let i = 0; i < steps; i++) {
    stepPlayer(p, full, SIM_DT, BAJUN_EAST, c.speed, c.attackCd, c.skillCd, 0)
  }
}

describe('玩家死亡与复活', () => {
  it('倒计时期间不响应输入', () => {
    const p = mkDead()
    const x0 = p.x
    run(p, 10, { right: true, attack: true })
    expect(p.x).toBe(x0)
    expect(p.anim).toBe('dead')
  })

  it('倒计时走完后在出生点满血复活', () => {
    const p = mkDead()
    run(p, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    expect(p.dead).toBe(false)
    expect(p.hp).toBe(p.maxHp)
    expect(p.x).toBe(BAJUN_EAST.spawnX)
    expect(p.y).toBe(BAJUN_EAST.spawnY)
    expect(p.anim).toBe('idle')
  })

  it('复活不掉经验、不掉五铢、不掉背包', () => {
    const p = mkDead()
    run(p, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    expect(p.exp).toBe(40)
    expect(p.wuzhu).toBe(300)
    expect(p.inventory).toEqual([{ itemId: 'jinchuangyao', count: 2 }])
    expect(p.hasSkill).toBe(true)
  })

  it('复活后立刻可以移动', () => {
    const p = mkDead()
    run(p, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    const x0 = p.x
    run(p, 6, { right: true })
    expect(p.x).toBeGreaterThan(x0)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/sim.respawn.test.ts`
Expected: FAIL —— 倒计时走完后 `p.dead` 仍为 true

- [ ] **Step 3: 在 `shared/sim.ts` 的 `stepPlayer` 里加复活**

把死亡分支替换成：

```ts
  if (p.dead) {
    p.respawn = tickDown(p.respawn, dt)
    p.vx = 0
    p.vy = 0
    if (p.respawn === 0) {
      p.dead = false
      p.hp = p.maxHp
      p.x = map.spawnX
      p.y = map.spawnY
      p.onGround = false
      p.anim = 'idle'
    } else {
      p.anim = 'dead'
    }
    return actions
  }
```

- [ ] **Step 4: 给 `Connection` 加指数退避重连**

`client/net/Connection.ts` 整体替换成：

```ts
import { RECONNECT_DELAYS_MS } from '../../shared/constants'
import type { ClassId } from '../../shared/types'
import type { ClientMsg, ServerMsg } from '../../shared/protocol'

export interface JoinArgs {
  nickname: string
  cls: ClassId
  token?: string
}

export interface ConnHandlers {
  onWelcome(msg: Extract<ServerMsg, { t: 'welcome' }>): void
  onSnapshot(msg: Extract<ServerMsg, { t: 'snapshot' }>): void
  onChat(msg: Extract<ServerMsg, { t: 'chat' }>): void
  onEvent(msg: Extract<ServerMsg, { t: 'event' }>): void
  onError(msg: Extract<ServerMsg, { t: 'error' }>): void
  onReconnecting(attempt: number): void
  onGiveUp(): void
}

export function serverUrl(): string {
  if (import.meta.env.DEV) return 'ws://localhost:3000'
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${proto}://${location.host}`
}

export class Connection {
  private ws: WebSocket | null = null
  private join: JoinArgs | null = null
  private attempt = 0
  private closedByUs = false
  private retryTimer: number | null = null

  constructor(private url: string, private handlers: ConnHandlers) {}

  open(join: JoinArgs): void {
    this.join = join
    this.closedByUs = false
    this.dial()
  }

  private dial(): void {
    const ws = new WebSocket(this.url)
    this.ws = ws

    ws.addEventListener('open', () => {
      this.attempt = 0
      const j = this.join
      if (!j) return
      // 重连时带上 token，服务端据此恢复同一角色
      const token = localStorage.getItem('sg_token') ?? j.token
      this.send({ t: 'join', nickname: j.nickname, cls: j.cls, ...(token ? { token } : {}) })
    })

    ws.addEventListener('message', (e) => {
      let msg: ServerMsg
      try {
        msg = JSON.parse(String(e.data)) as ServerMsg
      } catch {
        return
      }
      switch (msg.t) {
        case 'welcome': this.handlers.onWelcome(msg); break
        case 'snapshot': this.handlers.onSnapshot(msg); break
        case 'chat': this.handlers.onChat(msg); break
        case 'event': this.handlers.onEvent(msg); break
        case 'error': this.handlers.onError(msg); break
      }
    })

    ws.addEventListener('close', () => {
      this.ws = null
      if (this.closedByUs) return
      this.scheduleRetry()
    })
  }

  private scheduleRetry(): void {
    if (this.attempt >= RECONNECT_DELAYS_MS.length) {
      this.handlers.onGiveUp()
      return
    }
    const delay = RECONNECT_DELAYS_MS[this.attempt]
    this.attempt += 1
    this.handlers.onReconnecting(this.attempt)
    this.retryTimer = window.setTimeout(() => this.dial(), delay)
  }

  send(msg: ClientMsg): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg))
    }
  }

  close(): void {
    this.closedByUs = true
    if (this.retryTimer !== null) window.clearTimeout(this.retryTimer)
    this.ws?.close()
    this.ws = null
  }
}
```

- [ ] **Step 5: GameScene 适配重连与死亡表现**

把 `onClose` 换成新的两个回调：

```ts
      onReconnecting: (n) => this.notice(`连接中断，正在重连（第 ${n} 次）…`),
      onGiveUp: () => this.notice('连接断开，请刷新页面'),
```

`onWelcome` 里加三句，让重连后本地状态与插值缓冲从头重建（`needsResync` 字段与它在 `applySnapshot`/`update` 里的分支在 Task 8 就已存在，这里只是重连时重新置位）：

```ts
      onWelcome: (m) => {
        this.myId = m.playerId
        localStorage.setItem('sg_token', m.token)
        this.needsResync = true
        this.interp.clear()
        this.mobInterp.clear()
      },
```

重连后 `seq` 必须归零，否则服务端的去重游标对不上（新连接的 `lastSeqAccepted` 是 -1，但客户端 seq 已经很大——虽然仍能递增通过，但和解基准会错乱）。在同一处补：

```ts
        this.seq = 0
        this.outbox = []
```

死亡表现：`renderSelf` 里根据 `p.dead` 调透明度并显示倒计时：

```ts
    this.myBody.setAlpha(p.dead ? 0.3 : 1)
    if (p.dead) {
      this.myLabel.setText(`${this.nickname}（${p.respawn.toFixed(1)}s 后复活）`)
    } else if (this.myLabel.text !== this.nickname) {
      this.myLabel.setText(this.nickname)
    }
```

- [ ] **Step 6: 运行测试确认通过**

Run: `npm test`
Expected: PASS

- [ ] **Step 7: 手动验收**

1. 站在红貂旁边不动，被打死

Expected: 角色变半透明躺地，昵称变成「甲（2.4s 后复活）」，3 秒后在地图最左侧出生点满血站起；等级、五铢、背包一样不少；另一个窗口能看到你倒地和复活

2. 在服务端终端按 Ctrl-C 停掉，等两秒再 `npm run dev:server` 起回来

Expected: 画面上依次出现「连接中断，正在重连（第 1 次）…」「第 2 次」…，服务器回来后自动重连成功，角色恢复原等级与背包，可以继续操作

- [ ] **Step 8: 提交**

```bash
npm run typecheck
git add -A
git commit -m "feat: 玩家死亡复活与客户端断线重连"
```

---

### Task 18: 接入 CC0 像素素材

**Files:**
- Create: `client/public/assets/hero.png`, `client/public/assets/weapons.png`, `client/public/assets/mob.png`, `client/public/assets/tiles.png`, `client/public/assets/CREDITS.md`
- Modify: `client/render/Sprites.ts`（改为贴图与动画）、`client/scenes/GameScene.ts`（加 `preload`，方块换精灵）
- Test: 手动

**Interfaces:**
- Consumes: 无新依赖
- Produces: `client/render/Sprites.ts` 对外接口保持不变，新增 `preloadAssets(scene)`、`registerAnims(scene)`、`makeActor(scene, kind, tint)`；`makeBody` 保留为无素材时的降级路径

> **这一步是整个计划里唯一需要人工介入的地方。** 素材要下载、要看许可证。代码侧只认下面这份「素材契约」，你换任何一套 CC0 素材，只要切成契约要求的规格，代码一行不用改。
>
> **顺序与 spec 不同。** Spec 第 14 节把接素材放在 Phase 1 末尾，这里挪到了最后。理由：全程用色块能让前 17 个任务的每一次手动验收都聚焦在逻辑对不对，而不是「贴图怎么歪了」；等所有玩法定稿再一次性换皮，返工最少。渲染层从 Task 8 起就是隔离的，挪动位置不增加任何工作量。

- [ ] **Step 1: 挑素材并逐个确认许可证**

从这几处挑（**必须打开每个素材页确认许可证文本是 CC0**，itch.io 的「free」标签不等于 CC0）：

- [Kenney](https://kenney.nl) —— 全站 CC0，风格统一、已切好，最省事
- [itch.io CC0 平台游戏素材](https://itch.io/game-assets/assets-cc0/genre-platformer)
- [itch.io CC0 像素素材](https://itch.io/game-assets/assets-cc0/tag-pixel-art)
- [OpenGameArt CC0 资源合集](https://opengameart.org/content/cc0-resources) —— 站内混有 CC0 / CC-BY / GPL，必须逐个核对

**只要有一个素材的许可证不是 CC0 或需要署名，就换掉它，不要「先用着回头再说」。**

- [ ] **Step 2: 按素材契约切图**

放到 `client/public/assets/`，Vite 会原样拷进构建产物。四个文件的规格是**硬约定**：

| 文件 | 帧尺寸 | 帧序（从 0 开始，横向排列） |
|---|---|---|
| `hero.png` | 48 × 48 | 0-3 待机，4-9 跑动，10 跳跃，11-13 攻击，14 死亡 |
| `weapons.png` | 48 × 48 | 0 剑（剑侍），1 斧（豪杰），2 杖（阴阳士），3 扇（仙术士） |
| `mob.png` | 36 × 36 | 0-3 待机，4-9 跑动，10 死亡 |
| `tiles.png` | 32 × 32 | 0 实心地面块 |

角色美术只需要**一套**：4 个职业靠 tint 换色 + `weapons.png` 里对应帧的武器叠加区分。找不到现成武器图时，自己拿画图软件拉 4 个不同颜色的小方块拼成 192×48 也够用——代码只认帧号。

- [ ] **Step 3: 写 `client/public/assets/CREDITS.md`**

逐个素材记下来源与许可证，格式如下（把方括号内容换成实际值）：

```markdown
# 素材来源

本 demo 使用的全部美术素材均为 CC0（公有领域），可自由使用、修改、再分发，无需署名。
下表仍逐项记录来源，以便日后核查。

| 文件 | 来源 | 作者 | 许可证 | 核对日期 |
|---|---|---|---|---|
| hero.png | [素材页 URL] | [作者名] | CC0 1.0 | [YYYY-MM-DD] |
| weapons.png | [素材页 URL] | [作者名] | CC0 1.0 | [YYYY-MM-DD] |
| mob.png | [素材页 URL] | [作者名] | CC0 1.0 | [YYYY-MM-DD] |
| tiles.png | [素材页 URL] | [作者名] | CC0 1.0 | [YYYY-MM-DD] |
```

- [ ] **Step 4: 重写 `client/render/Sprites.ts`**

```ts
import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import { MOB_H, MOB_W, PLAYER_H, PLAYER_W } from '../../shared/constants'
import type { MapDef } from '../../shared/map'
import type { AnimName, ClassId } from '../../shared/types'

/**
 * 渲染层与逻辑层的唯一接缝。
 * 换素材只改这个文件；GameScene 与 shared/ 一行不动。
 */

const HERO_KEY = 'hero'
const WEAPON_KEY = 'weapons'
const MOB_KEY = 'mob'
const TILE_KEY = 'tiles'

/** 职业 → weapons.png 帧号 */
const WEAPON_FRAME: Record<ClassId, number> = {
  jianshi: 0,
  haojie: 1,
  yinyangshi: 2,
  xianshushi: 3,
}

export function preloadAssets(scene: Phaser.Scene): void {
  scene.load.spritesheet(HERO_KEY, 'assets/hero.png', { frameWidth: 48, frameHeight: 48 })
  scene.load.spritesheet(WEAPON_KEY, 'assets/weapons.png', { frameWidth: 48, frameHeight: 48 })
  scene.load.spritesheet(MOB_KEY, 'assets/mob.png', { frameWidth: 36, frameHeight: 36 })
  scene.load.spritesheet(TILE_KEY, 'assets/tiles.png', { frameWidth: 32, frameHeight: 32 })
}

export function registerAnims(scene: Phaser.Scene): void {
  const add = (key: string, sheet: string, frames: number[], rate: number, repeat: number): void => {
    if (scene.anims.exists(key)) return
    scene.anims.create({
      key,
      frames: frames.map((f) => ({ key: sheet, frame: f })),
      frameRate: rate,
      repeat,
    })
  }

  add('hero-idle', HERO_KEY, [0, 1, 2, 3], 6, -1)
  add('hero-run', HERO_KEY, [4, 5, 6, 7, 8, 9], 12, -1)
  add('hero-jump', HERO_KEY, [10], 1, 0)
  add('hero-attack', HERO_KEY, [11, 12, 13], 14, 0)
  add('hero-cast', HERO_KEY, [11, 12], 6, -1)
  add('hero-dead', HERO_KEY, [14], 1, 0)

  add('mob-idle', MOB_KEY, [0, 1, 2, 3], 5, -1)
  add('mob-run', MOB_KEY, [4, 5, 6, 7, 8, 9], 10, -1)
  add('mob-attack', MOB_KEY, [4, 5], 10, 0)
  add('mob-cast', MOB_KEY, [0], 1, 0)
  add('mob-dead', MOB_KEY, [10], 1, 0)
}

export interface Actor {
  body: Phaser.GameObjects.Sprite
  weapon: Phaser.GameObjects.Sprite | null
  setPos(x: number, y: number, facing: number): void
  play(anim: AnimName): void
  setAlpha(a: number): void
  destroy(): void
}

/** 玩家：角色精灵 + 武器叠加层，tint 区分职业 */
export function makePlayerActor(scene: Phaser.Scene, cls: ClassId): Actor {
  const body = scene.add.sprite(0, 0, HERO_KEY, 0).setOrigin(0, 0)
  body.setDisplaySize(PLAYER_W * 1.5, PLAYER_H * 1.2)
  body.setTint(CLASSES[cls].tint)

  const weapon = scene.add.sprite(0, 0, WEAPON_KEY, WEAPON_FRAME[cls]).setOrigin(0, 0)
  weapon.setDisplaySize(PLAYER_W * 1.5, PLAYER_H * 1.2)

  let current: AnimName | null = null
  return {
    body,
    weapon,
    setPos(x, y, facing) {
      const flip = facing < 0
      body.setPosition(x - PLAYER_W * 0.25, y - PLAYER_H * 0.2).setFlipX(flip)
      weapon.setPosition(x - PLAYER_W * 0.25, y - PLAYER_H * 0.2).setFlipX(flip)
    },
    play(anim) {
      if (anim === current) return
      current = anim
      body.play(`hero-${anim}`, true)
    },
    setAlpha(a) {
      body.setAlpha(a)
      weapon.setAlpha(a)
    },
    destroy() {
      body.destroy()
      weapon.destroy()
    },
  }
}

export function makeMobActor(scene: Phaser.Scene): Actor {
  const body = scene.add.sprite(0, 0, MOB_KEY, 0).setOrigin(0, 0)
  body.setDisplaySize(MOB_W, MOB_H)
  let current: AnimName | null = null
  return {
    body,
    weapon: null,
    setPos(x, y, facing) {
      body.setPosition(x, y).setFlipX(facing < 0)
    },
    play(anim) {
      if (anim === current) return
      current = anim
      body.play(`mob-${anim}`, true)
    },
    setAlpha(a) {
      body.setAlpha(a)
    },
    destroy() {
      body.destroy()
    },
  }
}

/** 平台改用瓦片平铺；素材缺失时 Phaser 会画成空白，此时改回 fillRect 即可 */
export function drawPlatforms(scene: Phaser.Scene, map: MapDef): void {
  for (const pl of map.platforms) {
    const t = scene.add.tileSprite(pl.x, pl.y, pl.w, pl.h, TILE_KEY, 0)
    t.setOrigin(0, 0).setDepth(-10)
  }
}

// 以下三个在 Task 8 就已存在，继续保留：血条与昵称仍用图元绘制
export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add.text(0, 0, text, { fontSize: '13px', color: '#dfe3ec' }).setOrigin(0.5, 1)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number,
): void {
  const w = g.getData('w') as number
  g.clear()
  g.fillStyle(0x000000, 0.55)
  g.fillRect(x, y, w, 4)
  g.fillStyle(ratio > 0.3 ? 0x5ad46a : 0xe05252, 1)
  g.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), 4)
}
```

- [ ] **Step 5: GameScene 换用精灵**

import 里把 `makeBody` 换成 `makePlayerActor, makeMobActor, preloadAssets, registerAnims`。

新增 `preload()`：

```ts
  preload(): void {
    preloadAssets(this)
  }
```

`create()` 开头补 `registerAnims(this)`。

把三处 `makeBody(...)` 换成对应的 actor：

- 自己：`this.myActor = makePlayerActor(this, this.cls)`
- 远端玩家：`body: makePlayerActor(this, net.cls)`
- 怪：`body: makeMobActor(this)`

`RemoteView` 的 `body` 类型从 `Phaser.GameObjects.Rectangle` 改成 `Actor`。

三处渲染的 `setPosition` 改成 `setPos(x, y, facing)`，并补一行播动画：

```ts
      view.body.setPos(net.x, net.y, net.facing)
      view.body.play(net.anim)
      view.body.setAlpha(net.dead ? 0.3 : 1)
```

自己那处用 `this.recon.local` 的 `facing` 与 `anim`：

```ts
    this.myActor.setPos(x, y, p.facing)
    this.myActor.play(p.anim)
    this.myActor.setAlpha(p.dead ? 0.3 : 1)
```

`destroy` 处从三行 `.destroy()` 改成 `view.body.destroy()` + `view.label.destroy()` + `view.bar.destroy()`。

- [ ] **Step 6: 手动验收**

Run: `npm run dev:server` + `npm run dev:client`

Expected:
- 角色是像素小人，站着有待机动画，跑起来有跑动帧，跳跃时切成跳跃帧，按 A 播攻击动画
- 4 个职业颜色不同、手里武器不同
- 怪是像素怪，会走会待机，死亡时切成倒地帧
- 平台是瓦片贴图不是灰条
- 掉血、飘字、聊天气泡、HUD 全部照常工作（这些没动）

- [ ] **Step 7: 提交**

```bash
npm run typecheck
npm test
git add -A
git commit -m "feat: 接入 CC0 像素素材，替换色块渲染"
```

---

### Task 19: Dockerfile 与端到端验收

**Files:**
- Create: `Dockerfile`, `.dockerignore`, `README.md`
- Modify: `package.json`（把 `tsx` 从 devDependencies 移到 dependencies）
- Test: 容器内跑一遍完整验收清单

**Interfaces:**
- Consumes: 全部前置任务
- Produces: 可运行的容器镜像；`README.md` 记录启动方式

- [ ] **Step 1: 把 `tsx` 挪成生产依赖**

生产镜像会用 `npm ci --omit=dev` 装依赖，而服务端是靠 `tsx` 直接跑 TypeScript 的，所以 `tsx` 必须留在生产依赖里。

```bash
npm uninstall -D tsx
npm install tsx
```

- [ ] **Step 2: 写 `.dockerignore`**

```
node_modules
dist
.git
*.db
*.db-wal
*.db-shm
docs
tests
.DS_Store
```

- [ ] **Step 3: 写 `Dockerfile`**

```dockerfile
# 用 Debian slim 而不是 alpine：better-sqlite3 是原生模块，
# glibc 上能直接下到预编译产物，musl 上多半要现场 node-gyp 编译。
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/sg.db

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY shared ./shared
COPY server ./server

RUN mkdir -p /data
VOLUME ["/data"]
EXPOSE 3000

CMD ["npx", "tsx", "server/index.ts"]
```

- [ ] **Step 4: 构建镜像**

Run: `docker build -t nb-sg .`
Expected: 构建成功，最后一行 `naming to docker.io/library/nb-sg`

若 `better-sqlite3` 报 node-gyp 编译失败，在第二个 `FROM` 之后加一行装编译链：

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
```

- [ ] **Step 5: 起容器**

```bash
docker run --rm -p 3000:3000 -v nb-sg-data:/data --name nb-sg nb-sg
```

Expected: 输出 `巴郡东郊已开服：http://localhost:3000`

- [ ] **Step 6: 写 `README.md`**

```markdown
# 巴郡东郊 —— QQ三国风格横版 2D 联机 Demo

浏览器里多人联机的横版动作 demo，玩法与内容模仿《QQ三国》。
一张地图（巴郡东郊）、4 个职业（剑侍 / 豪杰 / 阴阳士 / 仙术士）、
3 种怪（竹叶青 / 小猕猴 / 红貂）、打怪掉秘籍解锁技能。

设计文档见 `docs/superpowers/specs/2026-08-19-qq-sanguo-2d-demo-design.md`。

## 本地开发

需要 Node 20+。

```bash
npm install
npm run dev:server   # 终端 1，权威服务器，:3000
npm run dev:client   # 终端 2，Vite 开发服务器，:5173
```

浏览器打开 http://localhost:5173 。开两个窗口就能联机。

## 容器运行

```bash
docker build -t nb-sg .
docker run --rm -p 3000:3000 -v nb-sg-data:/data nb-sg
```

打开 http://localhost:3000 。存档落在名为 `nb-sg-data` 的 volume 里。

## 操作

键位照搬《QQ三国》官方设定。

| 功能 | 键 |
|---|---|
| 移动 | ← → |
| 跳跃 | 空格 |
| 普攻 | A |
| 技能 | S（需先捡到本职业秘籍） |
| 金创药 | D |
| 拾取 | C |
| 背包 | F2 |
| 聊天 | Enter 发送，Esc 取消 |

## 测试

```bash
npm test        # Vitest，含模拟层单测与 WebSocket 集成测试
npm run typecheck
```

## 这不是什么

没有账号系统——身份是浏览器 localStorage 里一枚明文 token，谁拿到谁就是那个角色。
没有反外挂。部署到公网前这两件事都必须先解决。

美术素材来源与许可证见 `client/public/assets/CREDITS.md`，全部为 CC0。
```

- [ ] **Step 7: 端到端验收 —— 在容器里跑完整清单**

访问 `http://localhost:3000`，开两个浏览器窗口，逐条确认：

**联机核心**
1. 两个窗口选不同职业进入，能看见对方实时移动、跳跃，远端平滑不跳变
2. 本地操作无可感延迟
3. 关掉一个窗口，另一个窗口里对应角色消失

**战斗与职业**
4. 剑侍按 A 是近身快斩，豪杰是慢而重的斧劈，阴阳士与仙术士飞出弹丸
5. 豪杰移动明显比剑侍慢
6. 怪掉血飘黄字，玩家掉血飘红字，两个窗口都看得见

**技能与秘籍**
7. 开局 HUD 上 `[S]` 是暗的，标着「未习得，需秘籍」
8. 刷怪捡到本职业秘籍后弹出「习得招式：XXX」，`[S]` 变金色
9. 按 S 放技能：剑侍身周一圈、豪杰把怪定住 2 秒、阴阳士蓄气后远处炸开、仙术士给范围内玩家回血（另一窗口看得见 `+60`）
10. 技能进 CD 时 HUD 显示倒计时
11. 捡到别职业秘籍时提示「非本职业可用」，进背包不解锁

**成长与物品**
12. 杀怪涨经验，经验条推进，攒满弹出「升级！Lv.2」且血条变长回满
13. 掉落物 40 秒后自行消失
14. 走近按 C 拾取，五铢数上涨
15. 按 F2 开背包，物品按名字和数量列出，同种堆叠
16. 掉血后按 D 用金创药回 100 血，背包数量 −1

**聊天**
17. Enter 打字时角色不乱跑，发送后两个窗口都出现头顶气泡，5 秒后消失
18. 2 秒内连发第二条不出现

**死亡与存档**
19. 被怪打死后半透明躺地，3 秒后在出生点满血复活，等级与背包不丢
20. 刷新页面重新进入，等级、经验、五铢、背包、已学技能全部恢复
21. `docker stop nb-sg` 后重新 `docker run`，存档依然在

- [ ] **Step 8: 提交**

```bash
git add -A
git commit -m "feat: Dockerfile、README 与端到端验收清单"
```

---

## 验收全绿之后

Demo 完成。若要继续往下做，最自然的两个方向：

1. **补上游侠与唤灵。** `shared/classes.ts` 里加两行配置即可，判定原型已经够用——游侠的万箭穿心是 `ground_aoe` 的持续版，唤灵的云篆玄灵阵是 `ally_area` 的持续版。
2. **换掉 token 身份。** 这是部署公网前的硬前提，见 spec 第 9 节。
