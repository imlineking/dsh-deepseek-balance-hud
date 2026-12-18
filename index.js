/**
 * DeepSeek balance HUD — Host half.
 *
 * Reads the DeepSeek wallet balance for the API key DSH already holds and
 * serves it to this package's Client half over the authenticated `/api`
 * channel. The key never leaves the Host.
 *
 * @module dsh-deepseek-balance-hud
 */

const BALANCE_ENDPOINT = 'https://api.deepseek.com/user/balance'
const ROUTE = '/api/dsh-balance-hud'
/** Reference names a DeepSeek key may be stored under, in priority order. */
const KEY_REFS = ['DEEPSEEK_API_KEY', 'DEEPSEEK_KEY', 'DEEPSEEK_APIKEY']
const CACHE_MS = 15_000
const TIMEOUT_MS = 20_000

/** @param {unknown} value */
function toAmount(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

/** @param {unknown} body */
function readWallets(body) {
  const infos = body !== null && typeof body === 'object' ? body.balance_infos : undefined
  if (!Array.isArray(infos)) return []
  const wallets = []
  for (const info of infos) {
    if (info === null || typeof info !== 'object') continue
    const total = toAmount(info.total_balance)
    if (total === null) continue
    wallets.push({
      currency: typeof info.currency === 'string' ? info.currency : 'USD',
      total,
      granted: toAmount(info.granted_balance) ?? 0,
      toppedUp: toAmount(info.topped_up_balance) ?? 0,
    })
  }
  return wallets
}

export const name = 'dsh-deepseek-balance-hud'
export const inject = ['connection']

/**
 * @param {import('cordis').Context} ctx
 */
export function apply(ctx) {
  /** @type {{ at: number, payload: unknown } | null} */
  let cached = null
  /** @type {Promise<any> | null} */
  let pending = null

  const logger = ctx.logger ?? console

  async function resolveCredential() {
    const credentials = ctx.get('credentials')
    if (credentials !== undefined && credentials !== null) {
      for (const ref of KEY_REFS) {
        try {
          const found = await credentials.resolve(ref)
          if (found !== undefined && found !== null && typeof found.value === 'string' && found.value.trim() !== '') {
            return { key: found.value.trim(), ref }
          }
        } catch (error) {
          logger.debug?.('deepseek-balance-hud: credential lookup failed for %s: %s', ref, String(error))
        }
      }
    }
    const ambient = typeof process.env.DEEPSEEK_API_KEY === 'string' ? process.env.DEEPSEEK_API_KEY.trim() : ''
    if (ambient !== '') return { key: ambient, ref: 'env:DEEPSEEK_API_KEY' }
    return null
  }

  async function requestBalance() {
    const credential = await resolveCredential()
    if (credential === null) {
      return { ok: false, code: 'no-key', at: Date.now() }
    }
    try {
      const response = await fetch(BALANCE_ENDPOINT, {
        method: 'GET',
        headers: { authorization: `Bearer ${credential.key}`, accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) {
        const code = response.status === 401 || response.status === 403 ? 'bad-key' : 'http'
        return { ok: false, code, status: response.status, at: Date.now() }
      }
      const body = await response.json()
      return {
        ok: true,
        at: Date.now(),
        keyRef: credential.ref,
        available: body !== null && typeof body === 'object' ? body.is_available !== false : true,
        wallets: readWallets(body),
      }
    } catch (error) {
      return { ok: false, code: 'network', message: String(error instanceof Error ? error.message : error), at: Date.now() }
    }
  }

  /** @param {boolean} force */
  async function snapshot(force) {
    if (!force && cached !== null && Date.now() - cached.at < CACHE_MS) return cached.payload
    if (pending !== null) return pending
    pending = requestBalance()
    try {
      const payload = await pending
      cached = { at: payload.at ?? Date.now(), payload }
      return payload
    } finally {
      pending = null
    }
  }

  ctx.effect(
    () =>
      ctx.connection.fetch.register({
        path: ROUTE,
        methods: ['GET'],
        requestBody: 'buffered',
        fetch: async (request) => {
          let force = false
          try {
            force = new URL(request.url).searchParams.get('force') === '1'
          } catch {
            force = false
          }
          const payload = await snapshot(force)
          return Response.json(payload, { headers: { 'cache-control': 'no-store' } })
        },
      }),
    'deepseek-balance-hud: balance route',
  )
}
