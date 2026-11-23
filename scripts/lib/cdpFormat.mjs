/**
 * browser-check / guide-check 共用的 CDP 消息格式化（纯函数）。
 * 两边对 console 行的前缀不同，用 style 区分：bracket=[type] text，
 * guide=console.error: text（只收 error）。
 */
export function formatCdpMessage(m, opts = {}) {
  if (!m || typeof m.method !== 'string') return null
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params?.exceptionDetails ?? {}
    return { kind: 'error', text: `${d.text ?? ''} ${d.exception?.description ?? ''}`.trim() }
  }
  if (m.method === 'Runtime.consoleAPICalled') {
    const p = m.params ?? {}
    const args = p.args ?? []
    if (opts.style === 'guide') {
      if (p.type !== 'error') return null
      return { kind: 'error', text: 'console.error: ' + args.map((a) => a.description ?? String(a.value)).join(' ') }
    }
    const text = args
      .map((a) => a.value ?? a.description ?? a.unserializableValue ?? JSON.stringify(a.preview ?? ''))
      .join(' ')
    return { kind: 'log', text: `[${p.type}] ${text}` }
  }
  // guide-check 原本只收 Runtime 异常与 console.error，不收 Log.entryAdded；
  // 不按 style  gate 会把普通网络 404 误报成页面异常。
  if (opts.style !== 'guide' && m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') {
    const e = m.params.entry
    return { kind: 'error', text: `[log] ${e.text} ${e.url ?? ''}` }
  }
  return null
}
