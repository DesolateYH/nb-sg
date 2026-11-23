import type { IncomingHttpHeaders } from 'node:http'

/**
 * 这条连接的**可信来源地址**。按地址限流的一切都建立在它之上。
 *
 * 线上是 market 站的 nginx 反代 `/sg/`（见 deploy/market.conf），它设了
 * `X-Real-IP` 与 `X-Forwarded-For`；直连时这两个头压根不存在。难点在于
 * **请求头是客户端能写的**：谁都能带一个 `X-Real-IP: 1.2.3.4` 上来。
 * 无条件信它有两个后果，两个都不能接受 ——
 *   1. 每来一条连接换一个假地址，限流表里全是只用过一次的键，闸形同虚设；
 *   2. 反过来填**别人**的地址，就能把别人的配额用光，正常玩家反而进不来。
 *
 * 所以只有一条路：直连地址（socket 那一端，伪造不了）必须先落在
 * **已配置的**代理清单里，才肯去读请求头。清单默认是空的 —— 默认谁都不信，
 * 也就是默认用直连地址。
 */

/**
 * `::ffff:127.0.0.1` 这种 IPv4-mapped 地址规整成 `127.0.0.1`。
 *
 * 双栈监听下同一个 IPv4 客户端，Node 报出来的可能是带前缀的那一种，
 * 而配置里写的多半是不带前缀的 —— 不规整的话代理清单永远匹配不上，
 * 而那意味着「配了等于没配」，线上所有玩家会共用一个限流桶。
 */
export function normalizeAddress(raw: string | null | undefined): string {
  if (!raw) return ''
  const s = raw.trim()
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(s)
  return mapped ? mapped[1] : s
}

/** 逗号分隔的代理地址清单。空串、未配置都得到空集合 = 谁都不信 */
export function parseTrustedProxies(raw: string | null | undefined): ReadonlySet<string> {
  if (!raw) return new Set()
  return new Set(
    raw.split(',').map((s) => normalizeAddress(s)).filter((s) => s.length > 0),
  )
}

export interface ClientAddressArgs {
  /** socket 那一端的地址。`req.socket.remoteAddress` */
  socketAddress: string | null | undefined
  /** 这次升级请求的头。直连时里面不会有 X-Real-IP */
  headers?: IncomingHttpHeaders
  /** 已配置的代理地址。空集合 = 只认直连地址 */
  trustedProxies: ReadonlySet<string>
}

export function clientAddress(args: ClientAddressArgs): string {
  const direct = normalizeAddress(args.socketAddress)
  if (!args.trustedProxies.has(direct)) return direct

  const headers = args.headers ?? {}
  const real = normalizeAddress(headerValue(headers['x-real-ip']))
  if (real) return real

  // **取最后一段，不是第一段。** X-Forwarded-For 前面那几段是客户端自己写进
  // 来的，nginx 的 $proxy_add_x_forwarded_for 只在末尾追加它亲眼看到的地址。
  // 取第一段等于让每个人自选身份，这道闸就白设了。
  const xff = headerValue(headers['x-forwarded-for'])
  if (xff) {
    const parts = xff.split(',').map((s) => normalizeAddress(s)).filter((s) => s.length > 0)
    // 多级反代串联时，末尾那几段可能正是中间代理自己追加的地址。从右往左
    // 跳过所有已配置的可信代理，取第一级不可信地址才是真客户端；整条链都
    // 可信就退回直连地址。单级代理下最后一段本来就不可信，行为不变。
    for (let i = parts.length - 1; i >= 0; i--) {
      if (!args.trustedProxies.has(parts[i])) return parts[i]
    }
  }
  // 代理是可信的，但它一个头都没设：退回直连地址，而不是退回「没有地址」——
  // 空字符串会把所有这类连接并成同一个键
  return direct
}

/** 同名头出现多次时 Node 给的是数组。取第一条就够：多出来的那些同样不可信 */
function headerValue(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? ''
  return v ?? ''
}
