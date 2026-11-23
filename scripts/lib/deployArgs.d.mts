export interface DeployBase {
  /** 补过尾斜杠的原始 base */
  base: string
  /** http→ws / https→wss */
  wsUrl: string
  /** new URL(base).pathname，用于子路径资源前缀判断 */
  basePath: string
}

export function parseDeployBase(input?: string): DeployBase
