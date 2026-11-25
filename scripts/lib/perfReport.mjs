/**
 * perf.mjs 的报表派生层（纯函数，不碰进程/网络/控制台）。
 *
 * 指标怎么读、阈值怎么判、中文行怎么拼，原本混在脚本收尾的几十行里：
 * 阈值比较散在数组字面量，改一个判据就要在打印逻辑里翻。这里把「一行报表」
 * 变成可单测的数据结构：name/value/limit 负责呈现，ok/gate 负责判定，
 * 脚本只剩把 rows 写出去。NaN 指标比较恒 false，天然落成 FAIL 而不是假绿。
 */

/** 一行报表。gate=false 是「仅趋势」诊断项，永远不进失败计数（类型见 .d.mts）。 */
const f = (n, digits) => (Number.isFinite(n) ? n.toFixed(digits) : String(n))

/** 从一次采样的指标 + 本轮阈值现算全部报表行，顺序与旧脚本逐行一致。 */
export function perfReportRows(m, opt) {
  const rows = [
    { name: '服务端 tick 频率', value: `${f(m.tickHz, 2)} Hz`,
      limit: `≥ ${opt.tickHzMin}`, ok: m.tickHz >= opt.tickHzMin, gate: true },
    { name: '快照送达频率', value: `${f(m.deliveredHz, 2)} Hz`,
      limit: `≥ ${opt.tickHzMin}`, ok: m.deliveredHz >= opt.tickHzMin, gate: true },
    { name: '进程 CPU（含机器人）', value: `${f(m.cpuPct, 0)} %`,
      limit: '仅趋势', ok: true, gate: false },
    { name: '每客户端入站（线路）',
      value: `${f(m.msgsPerSec, 0)} 条/s  ${f(m.kbPerSec, 1)} KB/s`,
      limit: `≤ ${opt.kbMax} KB/s`, ok: m.kbPerSec <= opt.kbMax, gate: true },
    { name: '解压后 / 压缩率', value: `${f(m.rawKbPerSec, 1)} KB/s  ${f(m.ratio, 1)}×`,
      limit: '仅趋势', ok: true, gate: false },
    { name: '快照到达间隔 p50/p95',
      value: `${f(m.gap.p50, 0)} / ${f(m.gap.p95, 0)} ms`,
      limit: `p95 ≤ ${opt.gapP95Max}`, ok: m.gap.p95 <= opt.gapP95Max, gate: true },
    { name: '到达间隔 max / 挤在一起',
      value: `${f(m.gap.max, 0)} ms / ${m.gap.bunched} 次`,
      limit: '仅趋势', ok: true, gate: false },
  ]
  if (opt.browser) {
    rows.push(
      { name: '浏览器帧时间 p50', value: `${f(m.frame.p50, 1)} ms`,
        limit: '仅趋势', ok: true, gate: false },
      { name: '浏览器帧时间 p95', value: `${f(m.frame.p95, 1)} ms`,
        limit: `≤ ${opt.frameP95Max}`, ok: m.frame.p95 <= opt.frameP95Max, gate: true },
      { name: '浏览器帧时间 max', value: `${f(m.frame.max, 1)} ms`,
        limit: '仅趋势', ok: true, gate: false },
      { name: '主线程被占住',
        value: `${f(m.block.perSec, 0)} ms/s（${m.block.count} 次长任务）`,
        limit: `≤ ${opt.blockMax} ms/s`, ok: m.block.perSec <= opt.blockMax, gate: true },
    )
  }
  return rows
}

/** 真正的回归门只数 gate 行：趋势项再难看也不该让脚本退出码变 1。 */
export function perfFailedCount(rows) {
  return rows.filter((r) => r.gate && !r.ok).length
}

/** 整幅报表文本：抬头 + 分隔线 + 逐行判定，直接交给 console.log。 */
export function perfReportText(m, opt, meta) {
  const lines = [
    '',
    `人数 ${meta.roomSize}   窗口 ${f(meta.wallMs / 1000, 1)}s   ` +
      `帧样本 ${m.frame.n}   标称 tick ${meta.tickRate}Hz`,
    '─'.repeat(62),
  ]
  for (const r of perfReportRows(m, opt)) {
    lines.push(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(22)} ${r.value.padEnd(22)} ${r.limit}`)
  }
  lines.push('─'.repeat(62))
  return lines.join('\n')
}
