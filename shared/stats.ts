/**
 * 战绩。
 *
 * 到这一轮为止，一个角色身上唯一累积的东西是等级与背包。玩了一小时之后，
 * 「我打了多少只怪」「死过几次」「交过几张悬赏」一条都答不上来——而这些正是
 * 玩家事后会想起来的东西。四项，不多不少：
 *
 *   - 击杀 / 其中精英：精英**同时**记进两项。分开记的话「击杀」那一栏会漏掉
 *     精英，而玩家读那个数时想的是「一共打了多少只」
 *   - 阵亡：唯一一项「不想涨」的数，正因如此它才有意义
 *   - 交差悬赏：完成度的读数
 *
 * 攒了多少五铢**不记**：那是个存量不是流量，背包里那个数已经在说这件事。
 */

export interface Stats {
  kills: number
  elites: number
  deaths: number
  bounties: number
}

export function emptyStats(): Stats {
  return { kills: 0, elites: 0, deaths: 0, bounties: 0 }
}

/**
 * 战绩 +1，封顶在安全整数。
 *
 * 四处战绩原来直接 `+= 1`，逼近 MAX_SAFE_INTEGER 时结果丢精度，
 * 存档读回又因不安全被 parseStats 整条丢弃 —— 玩家一夜的战绩归零。
 * 与 parseStats 同口径：坏值归一成 0 后 +1，上限不再往上加。
 */
export function bumpStat(v: number): number {
  if (v === Infinity) return Number.MAX_SAFE_INTEGER
  const cur = Number.isSafeInteger(v) && v > 0 ? v : 0
  return Math.min(Number.MAX_SAFE_INTEGER, cur + 1)
}

/**
 * 战绩在人物页上的三行文案。原来四行 `row(...)` 的 label / value / desc / off
 * 都写在 UI 里，抽成纯函数后要用同一份文案的地方（人物页、分享、未来的总结页）
 * 不必各写一遍。精英不单独占一行 —— 它本来就是击杀那行的注脚。
 *
 * 面板数字不漂亮地画成 NaN：坏值一律归零，与 parseStats 的净化口径一致。
 */
export interface StatsLine {
  label: string
  value: string
  desc: string
  off: boolean
}

export function statsLines(s: Stats): StatsLine[] {
  const n = (v: number): number => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0)
  const kills = n(s?.kills)
  const elites = n(s?.elites)
  const deaths = n(s?.deaths)
  const bounties = n(s?.bounties)
  return [
    { label: '击杀', value: String(kills), desc: `其中守关精英 ${elites} 只`, off: false },
    { label: '阵亡', value: String(deaths), desc: deaths === 0 ? '一次都没倒下' : '', off: true },
    { label: '悬赏', value: String(bounties), desc: '张已交差', off: false },
  ]
}

const KEYS: (keyof Stats)[] = ['kills', 'elites', 'deaths', 'bounties']

/**
 * 从存档里那个字符串还原。**逐字段校验**：战绩是外部输入，
 * 坏了不该让整个角色读不出来。负数与小数一律当 0——存档被改过也不该
 * 出现「击杀 −5」这种读数。
 */
export function parseStats(raw: string | undefined): Stats {
  if (raw === undefined) return emptyStats()
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return emptyStats()
  }
  return sanitizeStats(v)
}

/**
 * 战绩对象的净化口径。与 parseStats 分开是因为存档有两条入口：
 * `Store.load` 走 parseStats（JSON 字符串），而 `restoreProfile` 收到的是
 * `profileOf` 的原样拷贝 —— 离线待保存那份根本不经过仓储。只守一条的话，
 * 负数 / 小数 / NaN / 「精英多于击杀」的坏战绩能直接进到活着的角色。
 */
export function sanitizeStats(raw: unknown): Stats {
  const out = emptyStats()
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return out
  const o = raw as Record<string, unknown>
  for (const k of KEYS) {
    const n = o[k]
    // 只收精确可数的整数：isInteger 放过 1e21 这类超出安全整数范围的
    // 数（能从 JSON 写出来，但 JS 已经不精确），进榜就是虚增击杀；
    // -0 一律归一成 +0，避免离线/在线读出两种零
    if (!Number.isSafeInteger(n) || (n as number) < 0) continue
    out[k] = (n as number) === 0 ? 0 : (n as number)
  }
  // 精英是击杀的子集：逐字段校验挡不住「击杀 1、精英 100」这种整体自相矛盾
  // 的存档，它会直接画成「击杀 1，其中精英 100 只」。夹回击杀数。
  if (out.elites > out.kills) out.elites = out.kills
  return out
}

/** 榜上一行要的最少信息。客户端从快照里的 players 现拼，不新加协议字段 */
export interface RankRow {
  nickname: string
  level: number
  kills: number
}

/**
 * 排名。先按等级、同级按击杀。
 *
 * **不就地排序**：传进来的是快照里那一份数组，就地排会打乱渲染顺序
 * （renderRemotes 遍历的是同一个数组）。
 */
export function rankPlayers<T extends RankRow>(rows: T[]): T[] {
  if (!Array.isArray(rows)) return []
  const num = (v: unknown): number => (Number.isFinite(v) ? (v as number) : 0)
  return [...rows].sort((a, b) =>
    (num(b?.level) - num(a?.level)) || (num(b?.kills) - num(a?.kills)))
}
