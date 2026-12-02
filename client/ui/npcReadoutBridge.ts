/**
 * NPC 江湖读数的懒加载桥。
 *
 * `npcReadoutPanel` 背后是 3000 个模块的静态目录，直接被 GameScene 引用会把
 * 这张表塞进入口 chunk。这里改成进场 `import()` 一次，读到货之前名字牌先空着，
 * 10Hz 的重绘会在下一帧补上文案。同步读数路径不变（纯函数，两端同值）。
 */
type LineFn = (npcId: unknown, nowMs: number) => string

const NPC_IDS = ['huolang', 'tiejiang', 'xuanshangpai'] as const

let line: LineFn | null = null
let pending: Promise<void> | null = null

/** 触发目录加载；重复调用只加载一次 */
export function preloadNpcReadout(): Promise<void> {
  pending ??= import('./npcReadoutPanel')
    .then((m) => { line = m.readoutLine })
    .catch(() => {})
  return pending
}

/** 单个 NPC 的读数行；未加载/未知 NPC 给空串 */
export function npcReadoutLine(npcId: unknown, nowMs: number): string {
  return line ? line(npcId, nowMs) : ''
}

/** 三位 NPC 的读数拼一行（人物页用）；未加载给空串 */
export function npcReadoutSummary(nowMs: number): string {
  if (!line) return ''
  return NPC_IDS.map((id) => line?.(id, nowMs) ?? '').filter(Boolean).join('　')
}
