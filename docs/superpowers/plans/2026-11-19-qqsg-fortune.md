# QQ三国开包算命系统 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 做一个独立部署的小服务，输入角色 id / 术数 / 地点，用真实梅花易数与奇门遁甲排盘，按固定规则映射出精确到分钟的开包时间与地点内的精确点位。

**Architecture:** 纯函数核心 `divine()` 负责校验、排盘、映射；`node:http` 提供 `POST /api/divine` 与单页 `GET /`；唯一依赖 `lunar-javascript` 提供农历/节气/干支。代码在本地 `/Users/ws.qiu/orca/projects/qqsg-fortune` 开发测试，整体部署到 120 宿主机 `/root/qqsg-fortune`，由 systemd 管理、nginx 挂到 `/sg/fortune/`。

**Tech Stack:** Node 20（宿主已有）、ESM、`node:test`、`node:http`、`lunar-javascript@1.7.8`

**Spec:** `docs/superpowers/specs/2026-11-19-qqsg-fortune-design.md`

---

## File Structure

```
qqsg-fortune/                      # 本地 /Users/ws.qiu/orca/projects/qqsg-fortune，部署 /root/qqsg-fortune
├── package.json                   # 依赖与脚本
├── src/
│   ├── constants.js               # 八卦/方位/点位/节气局表/干支常量
│   ├── meihua.js                  # 梅花起卦与映射（纯函数）
│   ├── qimen.js                   # 奇门起局排盘与映射（纯函数）
│   ├── divine.js                  # 入口：校验 + 调度 + 时间格式化
│   └── server.js                  # HTTP 服务 + 静态页面
├── public/
│   └── index.html                 # 单页界面
├── test/
│   ├── meihua.test.js
│   ├── qimen.test.js
│   ├── divine.test.js
│   └── server.test.js
├── deploy/
│   ├── qqsg-fortune.service       # systemd 单元
│   ├── nginx-location.conf        # nginx 片段
│   └── README.md                  # 部署步骤
└── README.md
```

---

### Task 1: 项目骨架与常量表

**Files:**
- Create: `package.json`
- Create: `src/constants.js`
- Test: `test/constants.test.js`

- [ ] **Step 1: 写失败测试**

`test/constants.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GUA, GONG_DIRECTION, PLACES, JIEQI, JU,
  YI, DOORS, STARS, GODS, GAN, ZHI, DUN_GAN,
} from '../src/constants.js'

test('八卦先天数、宫数、五行齐全', () => {
  assert.equal(GUA[1].name, '乾')
  assert.equal(GUA[1].gong, 6)
  assert.equal(GUA[5].name, '巽')
  assert.equal(GUA[5].gong, 4)
  assert.equal(Object.keys(GUA).length, 8)
})

test('九宫方位表是 1..9 且中宫为 5', () => {
  assert.deepEqual(Object.keys(GONG_DIRECTION).sort(), ['1','2','3','4','5','6','7','8','9'])
  assert.equal(GONG_DIRECTION[5], '中宫')
  assert.equal(GONG_DIRECTION[3], '正东')
})

test('四个地点各有 9 个点位且一一对应宫数', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), ['hefei','qishan','tianshu','yunmeng'])
  for (const p of Object.values(PLACES)) {
    assert.deepEqual(Object.keys(p.points).sort(), ['1','2','3','4','5','6','7','8','9'])
  }
  assert.equal(PLACES.qishan.points[3], '第三关·东麓箭塔')
  assert.equal(PLACES.tianshu.points[5], '天书中枢·本命灵台')
})

test('节气表 24 项，阴阳遁局表各覆盖 12 节气 × 3 元', () => {
  assert.equal(JIEQI.length, 24)
  assert.equal(JIEQI[0], '冬至')
  assert.equal(JIEQI[12], '夏至')
  assert.deepEqual(JU.阳遁['冬至'], [1,2,3])
  assert.deepEqual(JU.阴遁['夏至'], [9,6,3])
  assert.deepEqual(JU.阴遁['立冬'], [6,3,9])
  assert.equal(Object.keys(JU.阳遁).length, 12)
  assert.equal(Object.keys(JU.阴遁).length, 12)
})

test('三奇六仪、八门、九星、八神、干支常量', () => {
  assert.deepEqual(YI, ['戊','己','庚','辛','壬','癸','丁','丙','乙'])
  assert.equal(DOORS[3], '伤门')
  assert.equal(STARS[1], '天蓬')
  assert.deepEqual(GODS.slice(0, 3), ['值符','腾蛇','太阴'])
  assert.equal(GAN[0], '甲')
  assert.equal(ZHI[10], '戌')
  assert.equal(DUN_GAN['子'], '戊')
  assert.equal(DUN_GAN['寅'], '癸')
})
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: FAIL（`Cannot find module '../src/constants.js'`）

- [ ] **Step 3: 写 package.json 与常量表**

`package.json`:

```json
{
  "name": "qqsg-fortune",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "TZ=Asia/Shanghai node src/server.js",
    "test": "TZ=Asia/Shanghai node --test"
  },
  "dependencies": {
    "lunar-javascript": "1.7.8"
  }
}
```

`src/constants.js`:

```js
export const GUA = {
  1: { name: '乾', gong: 6, element: '金' },
  2: { name: '兑', gong: 7, element: '金' },
  3: { name: '离', gong: 9, element: '火' },
  4: { name: '震', gong: 3, element: '木' },
  5: { name: '巽', gong: 4, element: '木' },
  6: { name: '坎', gong: 1, element: '水' },
  7: { name: '艮', gong: 8, element: '土' },
  8: { name: '坤', gong: 2, element: '土' },
}

export const GONG_DIRECTION = {
  1: '正北', 2: '西南', 3: '正东', 4: '东南', 5: '中宫',
  6: '西北', 7: '正西', 8: '东北', 9: '正南',
}

export const PLACES = {
  qishan: {
    name: '岐山',
    points: {
      1: '第一关·北坡石阶', 2: '第二关·西南断崖', 3: '第三关·东麓箭塔',
      4: '第四关·东南密林', 5: '核心·八卦阵眼', 6: '第一关·西北营寨',
      7: '第二关·西侧栈道', 8: '第三关·东北山门', 9: '第四关·南侧祭坛',
    },
  },
  yunmeng: {
    name: '云梦',
    points: {
      1: '北岸·芦苇渡口', 2: '西南·鬼谷入口', 3: '东岸·龙吟台',
      4: '东南·毒雾林', 5: '中央·鬼谷阵眼', 6: '西北·断桥',
      7: '西岸·沉船处', 8: '东北·悬空洞', 9: '南岸·烛龙巢',
    },
  },
  hefei: {
    name: '合肥',
    points: {
      1: '北门·护城河', 2: '西南·暗道', 3: '东门·箭楼',
      4: '东南·粮仓', 5: '城内·府衙正堂', 6: '西北·城楼',
      7: '西门·吊桥', 8: '东北·军营', 9: '南门·校场',
    },
  },
  tianshu: {
    name: '天书',
    points: {
      1: '坎水灵台·北位', 2: '坤土灵台·西南位', 3: '震木灵台·东位',
      4: '巽木灵台·东南位', 5: '天书中枢·本命灵台', 6: '乾金灵台·西北位',
      7: '兑金灵台·西位', 8: '艮土灵台·东北位', 9: '离火灵台·南位',
    },
  },
}

export const JIEQI = [
  '冬至','小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种',
  '夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪',
]

export const JU = {
  阳遁: {
    '冬至':[1,2,3], '小寒':[2,5,8], '大寒':[3,6,9], '立春':[8,5,2],
    '雨水':[9,6,3], '惊蛰':[3,6,9], '春分':[4,7,1], '清明':[5,2,8],
    '谷雨':[6,3,9], '立夏':[4,7,1], '小满':[5,2,8], '芒种':[6,3,9],
  },
  阴遁: {
    '夏至':[9,6,3], '小暑':[8,5,2], '大暑':[7,4,1], '立秋':[2,5,8],
    '处暑':[3,6,9], '白露':[9,6,3], '秋分':[7,4,1], '寒露':[8,5,2],
    '霜降':[9,6,3], '立冬':[6,3,9], '小雪':[5,2,8], '大雪':[4,7,1],
  },
}

export const YI = ['戊','己','庚','辛','壬','癸','丁','丙','乙']

export const DOORS = {
  1:'休门', 2:'死门', 3:'伤门', 4:'杜门', 6:'开门', 7:'惊门', 8:'生门', 9:'景门',
}
export const STARS = {
  1:'天蓬', 2:'天芮', 3:'天冲', 4:'天辅', 6:'天心', 7:'天柱', 8:'天任', 9:'天英',
}
export const GODS = ['值符','腾蛇','太阴','六合','白虎','玄武','九地','九天']

export const GAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸']
export const ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']

// 甲子戊、甲戌己、甲申庚、甲午辛、甲辰壬、甲寅癸
export const DUN_GAN = { 子:'戊', 戌:'己', 申:'庚', 午:'辛', 辰:'壬', 寅:'癸' }
```

`npm install lunar-javascript@1.7.8` 若还没装。

- [ ] **Step 4: 跑测试确认通过**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: PASS（6 个测试）

- [ ] **Step 5: 提交（本地项目无 git 时跳过；若在 git 仓库内则提交）**

本服务部署在宿主机、不进 nb-sg 仓库；本地目录若未初始化 git 则跳过此步，只在 nb-sg 仓库提交计划与 spec 文档。

---

### Task 2: 梅花易数模块

**Files:**
- Create: `src/meihua.js`
- Test: `test/meihua.test.js`

- [ ] **Step 1: 写失败测试（含手工验算的固定用例）**

固定 `2026-11-19T19:30:00+08:00`（丙午年 农历十月十一 戌时）、角色 id `123`（R=6）：
- Y=午=7，M=10，D=11，H=戌=11
- U=(7+10+11+6)%8=34%8=2 → 兑
- L=(7+10+11+11+6)%8=45%8=5 → 巽
- A=45%6=3 → 动爻在下卦，用卦=巽 → 宫4 → 东南
- N=U+L+A=10 → +20h → 2026-11-20 15:30，分钟=(3×10)%60=30

`test/meihua.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { meihuaChart } from '../src/meihua.js'

const NOW = new Date('2026-11-19T19:30:00+08:00')

test('梅花起卦：固定时间与角色 id 手工验算', () => {
  const c = meihuaChart(NOW, 6)
  assert.equal(c.upper, '兑')
  assert.equal(c.lower, '巽')
  assert.equal(c.moving, 3)
  assert.equal(c.used, '巽')
  assert.equal(c.gong, 4)
  assert.equal(c.direction, '东南')
  assert.equal(c.U, 2)
  assert.equal(c.L, 5)
  assert.equal(c.A, 3)
  assert.equal(c.hours, 20)
  assert.equal(c.minute, 30)
})

test('动爻 4-6 时用卦取上卦', () => {
  // 只需验证动爻落在上卦区间时 used === upper
  for (let r = 0; r < 40; r++) {
    const c = meihuaChart(NOW, r)
    if (c.A >= 4) assert.equal(c.used, c.upper)
    else assert.equal(c.used, c.lower)
  }
})

test('梅花纯函数：同一 now 与 R 输出一致', () => {
  assert.deepEqual(meihuaChart(NOW, 6), meihuaChart(NOW, 6))
})
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: FAIL（`Cannot find module '../src/meihua.js'`）

- [ ] **Step 3: 实现梅花模块**

`src/meihua.js`:

```js
import lunar from 'lunar-javascript'
import { GUA, GONG_DIRECTION, ZHI } from './constants.js'

/** 由 UTC+8 的墙上时间取时辰序数（子=1..亥=12） */
export function hourBranch(now) {
  const h = now.getHours()
  return Math.floor(((h + 1) % 24) / 2) + 1
}

/**
 * 梅花易数起卦：时间（农历年月日时）+ 角色 id 数字和。
 * R 为角色 id 数字和，由 divine.js 计算后传入。
 */
export function meihuaChart(now, R) {
  const l = lunar.Lunar.fromDate(now)
  const Y = ZHI.indexOf(l.getYearZhi()) + 1
  const M = Math.abs(l.getMonth())
  const D = l.getDay()
  const H = hourBranch(now)

  const U = ((Y + M + D + R) % 8) || 8
  const L = ((Y + M + D + H + R) % 8) || 8
  const A = ((Y + M + D + H + R) % 6) || 6

  const upper = GUA[U].name
  const lower = GUA[L].name
  const used = A >= 4 ? upper : lower
  const gong = GUA[[U, L].find(n => GUA[n].name === used)].gong

  return {
    method: 'meihua',
    lunar: `${l.getYearInGanZhi()}年 农历${M}月${D}日 ${ZHI[H - 1]}时`,
    Y, M, D, H, R,
    U, L, A,
    upper, lower, moving: A, used,
    gong,
    direction: GONG_DIRECTION[gong],
    hours: (U + L + A) * 2,
    minute: (A * 10) % 60,
  }
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: PASS（全部测试通过）

---

### Task 3: 奇门遁甲模块

**Files:**
- Create: `src/qimen.js`
- Test: `test/qimen.test.js`

- [ ] **Step 1: 写失败测试（手工验算的固定用例）**

用例 A：`2026-12-22T12:00:00+08:00`，节气=冬至，日=庚午。
庚午干支序号=6（庚 index6、午 index6 → n=6），6%15=6 → 中元；冬至阳遁中元 → 2 局。

用例 B：`2026-06-21T12:00:00+08:00`，节气=夏至，日=丙寅。
丙寅干支序号=2（丙 index2、寅 index2 → n=2），2%15=2 → 上元；夏至阴遁上元 → 9 局。

用例 C：`2026-11-19T19:30:00+08:00`，节气=立冬，日=丁酉（序号 33，上元），阴遁 6 局；R=6 → 用神宫 g=7；时干庚（丁酉日戌时=庚戌）阴遁 6 局落宫 4（值符宫）；时支戌（H=11）自宫 4 逆行 10 步落宫 3 → 伤门（d=3）；N=g+d+J=7+3+6=16 → +32h，分钟=(6×10)%60=0。

`test/qimen.test.js`:

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { qimenChart, ganzhiIndex } from '../src/qimen.js'

test('干支序号：甲子=0、庚午=6、丙寅=2、丁酉=33', () => {
  assert.equal(ganzhiIndex('甲子'), 0)
  assert.equal(ganzhiIndex('庚午'), 6)
  assert.equal(ganzhiIndex('丙寅'), 2)
  assert.equal(ganzhiIndex('丁酉'), 33)
})

test('冬至日：阳遁中元 2 局', () => {
  const c = qimenChart(new Date('2026-12-22T12:00:00+08:00'), 6)
  assert.equal(c.jieqi, '冬至')
  assert.equal(c.yinyang, '阳遁')
  assert.equal(c.yuan, 1)          // 中元
  assert.equal(c.ju, 2)
})

test('夏至日：阴遁上元 9 局', () => {
  const c = qimenChart(new Date('2026-06-21T12:00:00+08:00'), 6)
  assert.equal(c.jieqi, '夏至')
  assert.equal(c.yinyang, '阴遁')
  assert.equal(c.yuan, 0)          // 上元
  assert.equal(c.ju, 9)
})

test('立冬日阴遁 6 局：值符、值使门、用神宫、应期手工验算', () => {
  const c = qimenChart(new Date('2026-11-19T19:30:00+08:00'), 6)
  assert.equal(c.jieqi, '立冬')
  assert.equal(c.yinyang, '阴遁')
  assert.equal(c.yuan, 0)
  assert.equal(c.ju, 6)
  assert.equal(c.hourGan, '庚')
  assert.equal(c.hourZhi, '戌')
  assert.equal(c.fuGong, 4)        // 庚落宫
  assert.equal(c.menGong, 3)       // 值使门落宫
  assert.equal(c.men, '伤门')
  assert.equal(c.gong, 7)          // 用神宫 = R%9+1
  assert.equal(c.direction, '正西')
  assert.equal(c.hours, 32)
  assert.equal(c.minute, 0)
})

test('奇门纯函数：同一 now 与 R 输出一致', () => {
  const now = new Date('2026-11-19T19:30:00+08:00')
  assert.deepEqual(qimenChart(now, 6), qimenChart(now, 6))
})
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: FAIL（`Cannot find module '../src/qimen.js'`）

- [ ] **Step 3: 实现奇门模块**

`src/qimen.js`:

```js
import lunar from 'lunar-javascript'
import {
  JIEQI, JU, YI, DOORS, STARS, GODS, GAN, ZHI, DUN_GAN, GONG_DIRECTION,
} from './constants.js'

/** 六十甲子序号（甲子=0） */
export function ganzhiIndex(ganzhi) {
  const g = GAN.indexOf(ganzhi[0])
  const z = ZHI.indexOf(ganzhi[1])
  for (let n = 0; n < 60; n++) {
    if (n % 10 === g && n % 12 === z) return n
  }
  throw new Error(`非法干支 ${ganzhi}`)
}

/** 宫位推进：阳遁顺行、阴遁逆行，返回 1..9 */
function moveGong(from, steps, yinyang) {
  const delta = yinyang === '阳遁' ? steps : -steps
  return ((((from - 1 + delta) % 9) + 9) % 9) + 1
}

/** 三奇六仪第 i 个（i=0..8）落在哪宫 */
function yiGong(i, ju, yinyang) {
  return moveGong(ju, i, yinyang)
}

/**
 * 奇门遁甲起局：时间定局、角色 id 报数定用神宫。
 */
export function qimenChart(now, R) {
  const l = lunar.Lunar.fromDate(now)
  const jieqi = l.getJieQi() || (l.getPrevJieQi()?.getName() ?? '')
  if (!JIEQI.includes(jieqi)) throw new Error(`无法识别节气 ${jieqi}`)

  const yinyang = JIEQI.indexOf(jieqi) < 12 ? '阳遁' : '阴遁'
  const dayGz = ganzhiIndex(l.getDayInGanZhi())
  const yuan = Math.floor((dayGz % 15) / 5)
  const ju = JU[yinyang][jieqi][yuan]

  // 时辰与时干支（五鼠遁：时干 = (日干*2 + 时支序) % 10）
  const h = Math.floor(((now.getHours() + 1) % 24) / 2)
  const hourZhi = ZHI[h]
  const dayGan = dayGz % 10
  const hourGan = GAN[(dayGan * 2 + h) % 10]

  // 值符：时干落宫（甲用遁甲六仪）
  const fuGan = hourGan === '甲' ? DUN_GAN[hourZhi] : hourGan
  const yiIndex = YI.indexOf(fuGan)
  const fuGong = yiGong(yiIndex, ju, yinyang)

  // 值使门：自值符宫按时支序数顺/逆行
  const menGong = moveGong(fuGong, h, yinyang)
  const men = DOORS[menGong] ?? (menGong === 5 ? DOORS[2] : '')

  // 用神宫：报数取宫
  const gong = (R % 9) + 1

  // 用神宫上的星、神（中宫寄坤2）。八神走外环 1,2,3,4,6,7,8,9，跳过中宫。
  const starGong = gong === 5 ? 2 : gong
  const star = STARS[starGong] ?? ''
  const GOD_RING = [1, 2, 3, 4, 6, 7, 8, 9]
  const ringIdx = p => GOD_RING.indexOf(p === 5 ? 2 : p)
  const start = ringIdx(fuGong)
  const target = ringIdx(gong)
  const godIndex = yinyang === '阳遁'
    ? ((target - start) % 8 + 8) % 8
    : ((start - target) % 8 + 8) % 8
  const god = GODS[godIndex]

  // 值使门落中宫时门为死门（原始宫 2），应期按原始宫计，不能用 5
  const menOriginalGong = menGong === 5 ? 2 : menGong

  return {
    method: 'qimen',
    lunar: `${l.getYearInGanZhi()}年 农历${Math.abs(l.getMonth())}月${l.getDay()}日`,
    jieqi, yinyang, yuan, ju,
    dayGanZhi: l.getDayInGanZhi(),
    hourGan, hourZhi,
    fuGan, fuGong,
    menGong, men, star, god,
    R, gong,
    direction: GONG_DIRECTION[gong],
    hours: (gong + menOriginalGong + ju) * 2,
    minute: (ju * 10) % 60,
  }
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: PASS

> 若 `立冬` 用例的 `fuGong`/`menGong` 与预期不符，先用 `node -e` 打印 `qimenChart(...)` 全量结果，对照 §7.2 的规则逐项核对移位方向（阳顺阴逆）与起算基数（时支序数），修正实现而非改测试期望。
>
> **实施中修正（2026-11-19）**：代码审查发现两处未覆盖分支的错误并已修复——八神必须走外环 `[1,2,3,4,6,7,8,9]`（跳过中宫，中宫寄坤2），不能用 1..9 裸宫号取模；值使门落中宫时 `d` 应取死门的原始宫 2，不能用 5 算应期。上面的实现代码已同步修正，并补了对应测试。

---

### Task 4: 核心入口与输入校验

**Files:**
- Create: `src/divine.js`
- Test: `test/divine.test.js`

- [ ] **Step 1: 写失败测试**

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { divine, roleDigitSum, formatTarget } from '../src/divine.js'

const NOW = new Date('2026-11-19T19:30:00+08:00')

test('角色 id 数字和：纯数字与混合字符', () => {
  assert.equal(roleDigitSum('123456789'), 45)
  assert.equal(roleDigitSum('a1'), 1 + ('a'.charCodeAt(0) % 10))
})

test('梅花：固定输入得出时间与地点', () => {
  const r = divine({ roleId: '123', method: 'meihua', place: 'qishan' }, NOW)
  assert.equal(r.time, '2026-11-20 15:30')
  assert.equal(r.location, '岐山·东南·第四关·东南密林')
  assert.equal(r.chart.method, 'meihua')
})

test('奇门：固定输入得出时间与地点', () => {
  const r = divine({ roleId: '123', method: 'qimen', place: 'tianshu' }, NOW)
  assert.equal(r.time, '2026-11-21 03:00')
  assert.equal(r.location, '天书·正西·兑金灵台·西位')
  assert.equal(r.chart.ju, 6)
})

test('输入校验：空 id / 超长 id / 非法 method / 非法 place', () => {
  assert.throws(() => divine({ roleId: '', method: 'meihua', place: 'qishan' }, NOW), /角色 id/)
  assert.throws(() => divine({ roleId: 'x'.repeat(65), method: 'meihua', place: 'qishan' }, NOW), /长度/)
  assert.throws(() => divine({ roleId: '1', method: 'ba zi', place: 'qishan' }, NOW), /术数/)
  assert.throws(() => divine({ roleId: '1', method: 'meihua', place: 'xxx' }, NOW), /地点/)
})

test('同参数完全可复现；换角色 id 结果变化', () => {
  const a = divine({ roleId: '123', method: 'meihua', place: 'hefei' }, NOW)
  const b = divine({ roleId: '123', method: 'meihua', place: 'hefei' }, NOW)
  const c = divine({ roleId: '124', method: 'meihua', place: 'hefei' }, NOW)
  assert.deepEqual(a, b)
  assert.notDeepEqual(a, c)
})
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: FAIL（`Cannot find module '../src/divine.js'`）

- [ ] **Step 3: 实现 divine.js**

`src/divine.js`:

```js
import { PLACES, GONG_DIRECTION } from './constants.js'
import { meihuaChart } from './meihua.js'
import { qimenChart } from './qimen.js'

const METHODS = new Set(['meihua', 'qimen'])

/** 角色 id → 数字和：数字取面值，其余字符取 code % 10 */
export function roleDigitSum(roleId) {
  let sum = 0
  for (let i = 0; i < roleId.length; i++) {
    const code = roleId.charCodeAt(i)
    sum += code >= 48 && code <= 57 ? code - 48 : code % 10
  }
  return sum
}

/** now + hours 小时，分钟设为 minute，秒/毫秒归零，格式 YYYY-MM-DD HH:mm */
export function formatTarget(now, hours, minute) {
  const t = new Date(now.getTime() + hours * 3600_000)
  t.setMinutes(minute, 0, 0)
  const p = n => String(n).padStart(2, '0')
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}`
}

export function divine(input, now = new Date()) {
  const { roleId, method, place } = input ?? {}
  if (typeof roleId !== 'string' || roleId.length === 0) throw new Error('角色 id 不能为空')
  if (roleId.length > 64) throw new Error('角色 id 长度不能超过 64')
  if (!METHODS.has(method)) throw new Error('术数只能是 meihua 或 qimen')
  if (!Object.hasOwn(PLACES, place)) throw new Error('地点不合法')

  if (new Date().getTimezoneOffset() !== -480) {
    throw new Error('服务必须运行在 UTC+8 时区（TZ=Asia/Shanghai）')
  }

  const R = roleDigitSum(roleId)
  const chart = method === 'meihua' ? meihuaChart(now, R) : qimenChart(now, R)
  const point = PLACES[place].points[chart.gong]

  return {
    time: formatTarget(now, chart.hours, chart.minute),
    location: `${PLACES[place].name}·${chart.direction}·${point}`,
    chart,
  }
}
```

- [ ] **Step 4: 跑测试确认通过**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: PASS

> 注意 `formatTarget` 用 `setMinutes` 在本地时区上改分钟；因已强制 TZ=Asia/Shanghai，与 `now` 的墙上时间一致。
>
> **实施中修正（2026-11-19）**：原代码用 `charCodeAt(i) % 10`，对数字 `'1'` 得 9，导致 `roleDigitSum('123')=10` 而非 6，所有固定用例时间都错。现已改为数字取面值（`code - 48`）、非数字取 `code % 10`。spec §3 已同步。

---

### Task 5: HTTP 服务与单页界面

**Files:**
- Create: `src/server.js`
- Create: `public/index.html`
- Test: `test/server.test.js`

- [ ] **Step 1: 写失败测试**

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { startServer } from '../src/server.js'

test('POST /api/divine 正常返回 time 与 location', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId: '123', method: 'meihua', place: 'qishan' }),
    })
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.match(body.time, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)
    assert.match(body.location, /^岐山·/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('POST /api/divine 非法参数返回 400', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/api/divine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId: '', method: 'meihua', place: 'qishan' }),
    })
    assert.equal(res.status, 400)
    assert.match((await res.json()).error, /角色 id/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})

test('GET / 返回页面 HTML', async () => {
  const s = await startServer(0)
  try {
    const port = s.address().port
    const res = await fetch(`http://127.0.0.1:${port}/`)
    assert.equal(res.status, 200)
    assert.match(await res.text(), /开包算命/)
  } finally {
    await new Promise(resolve => s.close(resolve))
  }
})
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: FAIL（`Cannot find module '../src/server.js'`）

- [ ] **Step 3: 实现 server.js 与页面**

`src/server.js`:

```js
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { divine } from './divine.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const INDEX = path.resolve(HERE, '../public/index.html')

function send(res, status, obj) {
  const body = JSON.stringify(obj)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

export function startServer(port = 8765) {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/api/divine') {
      let raw = ''
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 4096) return send(res, 400, { error: '请求体过大' })
      }
      try {
        const input = JSON.parse(raw)
        send(res, 200, divine(input))
      } catch (err) {
        send(res, 400, { error: err instanceof SyntaxError ? 'JSON 格式错误' : err.message })
      }
      return
    }
    if (req.method === 'GET' && (req.url === '/' || req.url === '')) {
      try {
        const html = await fs.readFile(INDEX)
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(html)
      } catch {
        res.writeHead(404); res.end('not found')
      }
      return
    }
    res.writeHead(404); res.end('not found')
  })
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)))
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 8765
  startServer(port).then(() => console.log(`qqsg-fortune listening on 127.0.0.1:${port}`))
}
```

`public/index.html`:

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>QQ三国开包算命</title>
<style>
  body { margin:0; background:#12100e; color:#e8d8b0; font-family:system-ui,"PingFang SC",serif; }
  main { max-width:560px; margin:40px auto; padding:24px; background:#1e1a15;
         border:1px solid #7a5c2e; border-radius:8px; box-shadow:0 0 24px #0008; }
  h1 { text-align:center; color:#e8b550; font-size:24px; letter-spacing:4px; }
  fieldset { border:1px solid #5c4728; margin:16px 0; padding:12px; }
  legend { color:#c9a45c; }
  label { margin-right:12px; white-space:nowrap; }
  input[type=text] { width:100%; box-sizing:border-box; padding:8px; background:#0f0d0b;
                     color:#e8d8b0; border:1px solid #5c4728; border-radius:4px; }
  button { width:100%; padding:10px; background:#8a5f22; color:#fff5d6; border:0;
           border-radius:4px; font-size:16px; cursor:pointer; }
  button:hover { background:#a8782e; }
  #result { margin-top:20px; text-align:center; }
  #result .row { margin:10px 0; font-size:18px; }
  #result .val { color:#ffd873; font-weight:bold; }
  #err { color:#e07070; text-align:center; min-height:20px; }
</style>
</head>
<body>
<main>
  <h1>开包算命</h1>
  <label>角色 ID</label>
  <input id="roleId" type="text" maxlength="64" placeholder="输入角色 id">
  <fieldset><legend>术数</legend>
    <label><input type="radio" name="method" value="meihua" checked> 梅花易数</label>
    <label><input type="radio" name="method" value="qimen"> 奇门遁甲</label>
  </fieldset>
  <fieldset><legend>地点</legend>
    <label><input type="radio" name="place" value="qishan" checked> 岐山</label>
    <label><input type="radio" name="place" value="yunmeng"> 云梦</label>
    <label><input type="radio" name="place" value="hefei"> 合肥</label>
    <label><input type="radio" name="place" value="tianshu"> 天书</label>
  </fieldset>
  <button id="go">起 卦</button>
  <div id="err"></div>
  <div id="result" hidden>
    <div class="row">开包时间：<span class="val" id="time"></span></div>
    <div class="row">精确地点：<span class="val" id="location"></span></div>
  </div>
</main>
<script>
document.getElementById('go').addEventListener('click', async () => {
  const err = document.getElementById('err')
  const result = document.getElementById('result')
  err.textContent = ''
  result.hidden = true
  const roleId = document.getElementById('roleId').value.trim()
  const method = document.querySelector('input[name=method]:checked').value
  const place = document.querySelector('input[name=place]:checked').value
  try {
    const res = await fetch('/api/divine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId, method, place }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '起卦失败')
    document.getElementById('time').textContent = data.time
    document.getElementById('location').textContent = data.location
    result.hidden = false
  } catch (e) {
    err.textContent = e.message
  }
})
</script>
</body>
</html>
```

- [ ] **Step 4: 跑测试确认通过**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: PASS

---

### Task 6: 部署配置文档

**Files:**
- Create: `deploy/qqsg-fortune.service`
- Create: `deploy/nginx-location.conf`
- Create: `deploy/README.md`
- Create: `README.md`

- [ ] **Step 1: 写 systemd 单元**

`deploy/qqsg-fortune.service`:

```ini
[Unit]
Description=QQ三国开包算命服务
After=network.target

[Service]
Type=simple
WorkingDirectory=/root/qqsg-fortune
Environment=TZ=Asia/Shanghai
Environment=PORT=8765
Environment=HOST=172.19.0.1
ExecStart=/usr/local/bin/node /root/qqsg-fortune/src/server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

- [ ] **Step 2: 写 nginx 片段**

`deploy/nginx-location.conf`:

```nginx
# 粘进 /root/market/deploy/nginx/conf.d/market.conf 的 server 块内，
# 放在 location /sg/ 之前（前缀更长者优先）。
location = /sg/fortune { return 301 /sg/fortune/; }

location /sg/fortune/ {
    proxy_pass http://172.19.0.1:8765/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

- [ ] **Step 3: 写部署 README**

`deploy/README.md`:

```markdown
# 部署到 example.com

## 前提
- 能 root 直连 example.com
- 宿主已有 Node 20 + npm

## 步骤

```bash
# 1. 上传
ssh root@example.com 'mkdir -p /root/qqsg-fortune'
scp -r /Users/ws.qiu/orca/projects/qqsg-fortune/. \
  root@example.com:/root/qqsg-fortune/

# 2. 装依赖（只装运行时）
ssh root@example.com 'cd /root/qqsg-fortune && npm install --omit=dev'

# 3. 装 systemd 单元并启动
scp /Users/ws.qiu/orca/projects/qqsg-fortune/deploy/qqsg-fortune.service \
  root@example.com:/etc/systemd/system/qqsg-fortune.service
ssh root@example.com 'systemctl daemon-reload && \
  systemctl enable --now qqsg-fortune && \
  systemctl is-active qqsg-fortune'

# 4. 改 nginx（先备份、后校验、再 reload）
ssh root@example.com 'cp /root/market/deploy/nginx/conf.d/market.conf \
  /root/market/deploy/nginx/conf.d/market.conf.bak-before-fortune'
scp /Users/ws.qiu/orca/projects/qqsg-fortune/deploy/nginx-location.conf \
  root@example.com:/root/
ssh root@example.com 'cat /root/nginx-location.conf >> /root/market/deploy/nginx/conf.d/market.conf'
ssh root@example.com 'docker exec market-web-1 nginx -t && \
  docker exec market-web-1 nginx -s reload'
```

注意：`cat >>` 追加到 server 块里还是块外，取决于 market.conf 结构；
追加前先看文件末尾是不是 `}` 收尾的 server 块，必要时手工插入到 `location /sg/` 之前。

## 验证

```bash
curl -s -X POST http://example.com/sg/fortune/api/divine \
  -H 'Content-Type: application/json' \
  -d '{"roleId":"123","method":"meihua","place":"qishan"}'
# 期望：{"time":"...","location":"岐山·...","chart":{...}}

curl -s -o /dev/null -w '%{http_code}\n' http://example.com/sg/fortune/
# 期望：200
```
```

- [ ] **Step 4: 写项目 README**

`README.md`: 简述用途、接口、本地 `npm test` / `npm start`、部署见 `deploy/README.md`。

---

### Task 7: 部署与线上验收

**Files:** 无（运维操作）

- [ ] **Step 1: 本地全量测试**

Run: `cd /Users/ws.qiu/orca/projects/qqsg-fortune && npm test`
Expected: PASS

- [ ] **Step 2: 按 deploy/README.md 上传到 120 并安装启动**

- [ ] **Step 3: 验证服务与页面**

```bash
ssh root@example.com 'systemctl is-active qqsg-fortune'
curl -s -X POST http://example.com/sg/fortune/api/divine \
  -H 'Content-Type: application/json' \
  -d '{"roleId":"123","method":"qimen","place":"tianshu"}'
curl -s -o /dev/null -w '%{http_code}\n' http://example.com/sg/fortune/
```

Expected: `active`、JSON 含 time/location、HTTP 200。

- [ ] **Step 4: 回归检查 market 与 nb-sg 不受影响**

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://example.com/
curl -s -o /dev/null -w '%{http_code}\n' http://example.com/sg/
```

Expected: 两者均为 200。

---

## Self-Review（计划对 spec 覆盖检查）

- §1 范围 → Task 2/3（真实排盘）+ Task 4（无 LLM、纯映射）
- §2 不做 → 计划中无 LLM / 存档 / 账号相关任务
- §3 约定 → Task 4 `roleDigitSum` + TZ 强制 + 纯函数 `divine(input, now)`
- §4 部署 → Task 6 + Task 7
- §5 接口 → Task 5
- §6 梅花 → Task 2
- §7 奇门 → Task 3
- §8 点位表 → Task 1（常量）+ Task 4（拼接）
- §9 页面 → Task 5
- §10 测试 → Task 1–5 各有失败测试步骤
- §11 验收 → Task 7
