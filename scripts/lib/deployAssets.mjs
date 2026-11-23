/**
 * verify-deploy.mjs 的两条纯判断（原来内联在脚本里）：
 * 子路径资源前缀、JS 产物是否已解压到足够大。
 */

export function expectAssetPrefix(jsSrc, basePath) {
  if (!basePath) return false
  if (basePath === '/') return true
  return typeof jsSrc === 'string' && jsSrc.startsWith(basePath)
}

export function bundleDownloadOk(status, byteLength) {
  return status === 200 && byteLength > 100_000
}
