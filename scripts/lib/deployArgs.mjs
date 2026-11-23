/**
 * verify-deploy.mjs 的入参归一化（纯函数，浏览器/网络都不碰，可单测）。
 *
 * 原来这段内联在脚本顶部：补尾斜杠、http→ws、取 pathname 判断子路径前缀。
 * 抽出来后参数规则有唯一出处，脚本和单测看到的是同一份逻辑。
 */
const DEFAULT_BASE = 'http://example.com/sg/'

export function parseDeployBase(input) {
  const raw = input ?? DEFAULT_BASE
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Error('参数错误：base 必须是 http(s) URL，例如 http://host/sg/')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('参数错误：base 必须是 http(s) URL，例如 http://host/sg/')
  }
  const base = raw.replace(/\/?$/, '/')
  return {
    base,
    wsUrl: base.replace(/^http/, 'ws'),
    // 从补过斜杠的 base 取 pathname，与原脚本一致：'/sg/' 而非 '/sg'，
    // 否则 '/sgother/x.js' 会误过 startsWith 前缀检查。
    basePath: new URL(base).pathname,
  }
}
