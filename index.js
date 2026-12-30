/**
 * dsh-usage-stats — Host half.
 *
 * 1. 按「提供商 + 模型」统计经过 DSH 发起的模型调用：今日 / 本月 / 累计的
 *    输入、输出、总 token、调用次数、最后调用时间。
 * 2. 通过 `llm/stream` waterfall 在请求真正发出之前检查日 / 月 / 总上限：
 *    达到上限时不调用 next()（请求不会到达适配器），直接返回一个自定义错误
 *    finish chunk（code: usage-quota-exceeded，不属于任何提供商的重试码，
 *    不会被自动重试）；插件不自动重试、不切换模型。用量达到 80% 仅提醒
 *    （日志 + 面板），不拦截。
 * 3. 用量以接口返回的 usage chunk 为准；未返回 usage 的调用单独标记
 *    （noUsage），不计入 token 上限。
 * 4. 数据只保存在本地 JSON 文件；插件不读取、不记录、不显示任何 API Key。
 * 5. 只统计经过 DSH 的调用；其他软件使用同一 Key 的用量无法统计（面板注明，
 *    以服务商控制台为准）。
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

export const name = 'dsh-usage-stats'

/** Host 服务依赖：用量面板的路由需要 webServer。 */
export const inject = ['webServer']

const BLOCK_CODE = 'usage-quota-exceeded'
const languages = Object.fromEntries(['en', 'zh-CN'].map((id) => [
  id, JSON.parse(readFileSync(new URL('./locale/' + id + '.json', import.meta.url), 'utf8')),
]))
const normalizeLanguage = (id) => /^zh(?:-|$)/i.test(id) ? 'zh-CN' : 'en'
const translate = (lang, key, vars = {}) => languages[lang].host[key]
  .replace(/\{(\w+)\}/g, (_, name) => String(vars[name]))

function configuration(ctx) {
  try { return ctx.get('configEditor')?.configuration?.() || [] }
  catch { return [] }
}
function configuredLanguage(ctx, fallback) {
  const row = configuration(ctx).find(({ entry }) => entry?.options?.name === '@deepseek-ai/dsh-client-locale'
    || ['locale', 'client-locale'].includes(entry?.options?.id))
  return normalizeLanguage(row?.override?.preference || row?.inherited?.preference || fallback)
}
const MAX_BODY_BYTES = 64 * 1024

const pad = (n) => String(n).padStart(2, '0')
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
const emptyBucket = () => ({
  input: 0,
  output: 0,
  calls: 0,
  noUsage: 0,
  aborted: 0,
  blocked: 0,
  disabledBlocked: 0,
  lastAt: 0,
  lastBlockedAt: 0,
})
const keyOf = (provider, model) => `${provider}|${model}`
const splitKey = (key) => {
  const i = key.indexOf('|')
  return i < 0 ? [key, ''] : [key.slice(0, i), key.slice(i + 1)]
}
const normLimit = (value) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0)
const emptyLimits = () => ({ daily: 0, monthly: 0, total: 0 })

function resolveDataDir(ctx) {
  const candidates = []
  if (process.env.DSH_PROFILE_DIR) {
    candidates.push(join(process.env.DSH_PROFILE_DIR, 'plugin-data', 'dsh-usage-stats'))
  }
  if (ctx) {
    try {
      const base = typeof ctx.get === 'function' ? ctx.get('baseDir') : undefined
      if (typeof base === 'string' && base) {
        candidates.push(join(base, 'plugin-data', 'dsh-usage-stats'))
      }
    } catch {
      /* baseDir not available in this profile */
    }
  }
  candidates.push(join(homedir(), '.dsh', 'plugin-data', 'dsh-usage-stats'))
  for (const dir of candidates) {
    try {
      mkdirSync(dir, { recursive: true })
      return dir
    } catch {
      /* try next candidate */
    }
  }
  throw new Error('dsh-usage-stats: could not create a local data directory')
}

/** 本地用量 + 上限存储。所有修改最终原子写入 usage.json。 */
class UsageStore {
  constructor(dataDir) {
    this.dir = dataDir
    this.file = join(dataDir, 'usage.json')
    this.marker = join(dataDir, 'selftest.enabled')
    this.data = this.load()
    this.timer = null
  }

  load() {
    try {
      if (!existsSync(this.file)) return { version: 1, models: {}, limits: {}, disabled: { keys: {}, providers: {} } }
      const parsed = JSON.parse(readFileSync(this.file, 'utf8'))
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
        return { version: 1, models: {}, limits: {}, disabled: { keys: {}, providers: {} } }
      }
      return {
        version: 1,
        models: parsed.models && typeof parsed.models === 'object' ? parsed.models : {},
        limits: parsed.limits && typeof parsed.limits === 'object' ? parsed.limits : {},
        disabled:
          parsed.disabled && typeof parsed.disabled === 'object'
            ? {
                keys: parsed.disabled.keys && typeof parsed.disabled.keys === 'object' ? parsed.disabled.keys : {},
                providers:
                  parsed.disabled.providers && typeof parsed.disabled.providers === 'object' ? parsed.disabled.providers : {},
              }
            : { keys: {}, providers: {} },
      }
    } catch {
      return { version: 1, models: {}, limits: {}, disabled: { keys: {}, providers: {} } }
    }
  }

  flush() {
    try {
      const tmp = this.file + '.tmp'
      writeFileSync(tmp, JSON.stringify(this.data))
      renameSync(tmp, this.file)
    } catch {
      /* next flush retries */
    }
  }

  scheduleFlush() {
    if (this.timer) return
    this.timer = setTimeout(() => {
      this.timer = null
      this.flush()
    }, 250)
    if (typeof this.timer.unref === 'function') this.timer.unref()
  }

  roll(model, now) {
    const dk = dateKey(now)
    const mk = monthKey(now)
    if (!model.daily || model.daily.date !== dk) model.daily = { ...emptyBucket(), date: dk }
    if (!model.month || model.month.month !== mk) model.month = { ...emptyBucket(), month: mk }
    if (!model.total) model.total = emptyBucket()
  }

  model(key, now = new Date()) {
    if (!this.data.models[key]) {
      this.data.models[key] = {
        daily: { ...emptyBucket(), date: dateKey(now) },
        month: { ...emptyBucket(), month: monthKey(now) },
        total: emptyBucket(),
        lastBlocked: null,
      }
    }
    this.roll(this.data.models[key], now)
    return this.data.models[key]
  }

  totals(key) {
    const m = this.data.models[key]
    if (!m) return { input: 0, output: 0 }
    return { input: m.total.input || 0, output: m.total.output || 0 }
  }

  limits(key) {
    const l = this.data.limits[key]
    return l ? { daily: l.daily || 0, monthly: l.monthly || 0, total: l.total || 0 } : emptyLimits()
  }

  setLimits(key, patch) {
    const next = {
      daily: normLimit(patch.daily),
      monthly: normLimit(patch.monthly),
      total: normLimit(patch.total),
    }
    if (next.daily === 0 && next.monthly === 0 && next.total === 0) {
      delete this.data.limits[key]
    } else {
      this.data.limits[key] = next
    }
    this.scheduleFlush()
    return { ...next }
  }

  removeModel(key) {
    const hadModel = delete this.data.models[key]
    const hadLimits = delete this.data.limits[key]
    const hadDisabled = delete this.data.disabled.keys[key]
    this.scheduleFlush()
    return hadModel || hadLimits || hadDisabled
  }

  /** 清零单个模型的统计；保留其上限与禁用状态。 */
  clearStats(key, now = new Date()) {
    const m = this.data.models[key]
    if (m) {
      this.data.models[key] = {
        daily: { ...emptyBucket(), date: dateKey(now) },
        month: { ...emptyBucket(), month: monthKey(now) },
        total: emptyBucket(),
        lastBlocked: null,
      }
    }
    this.scheduleFlush()
    return Boolean(m)
  }

  setModelDisabled(key, disabled) {
    if (disabled) this.data.disabled.keys[key] = true
    else delete this.data.disabled.keys[key]
    this.scheduleFlush()
    return Boolean(disabled)
  }

  setProviderDisabled(provider, disabled) {
    if (disabled) this.data.disabled.providers[provider] = true
    else delete this.data.disabled.providers[provider]
    this.scheduleFlush()
    return Boolean(disabled)
  }

  /** @returns null | 'model' | 'provider' */
  disabledState(provider, model) {
    if (this.data.disabled.providers[provider]) return 'provider'
    if (this.data.disabled.keys[keyOf(provider, model)]) return 'model'
    return null
  }

  markDisabledBlock(key, scope, now = new Date()) {
    const m = this.model(key, now)
    const t = now.getTime()
    m.total.disabledBlocked = (m.total.disabledBlocked || 0) + 1
    m.total.lastBlockedAt = t
    m.lastBlocked = {
      period: scope === 'provider' ? 'provider-disabled' : 'model-disabled',
      at: t,
      limit: 0,
      used: (m.total.input || 0) + (m.total.output || 0),
    }
    this.scheduleFlush()
  }

  /**
   * 请求前检查。
   * @returns null | { blocked: true, period, limit, used } | { warn: true, period, limit, used, ratio }
   */
  check(key, now = new Date()) {
    const m = this.data.models[key]
    const limits = this.data.limits[key]
    if (!m || !limits) return null
    this.roll(m, now)
    const entries = [
      ['daily', limits.daily || 0, m.daily],
      ['monthly', limits.monthly || 0, m.month],
      ['total', limits.total || 0, m.total],
    ]
    for (const [period, limit, bucket] of entries) {
      if (limit <= 0) continue
      const used = (bucket.input || 0) + (bucket.output || 0)
      if (used >= limit) return { blocked: true, period, limit, used }
    }
    for (const [period, limit, bucket] of entries) {
      if (limit <= 0) continue
      const used = (bucket.input || 0) + (bucket.output || 0)
      const ratio = used / limit
      if (ratio >= 0.8) return { warn: true, period, limit, used, ratio }
    }
    return null
  }

  record(key, usage, flags = {}, now = new Date()) {
    const m = this.model(key, now)
    const t = now.getTime()
    const hasUsage = Boolean(usage) && typeof usage.inputTokens === 'number' && typeof usage.outputTokens === 'number'
    for (const bucket of [m.daily, m.month, m.total]) {
      bucket.calls += 1
      if (t > bucket.lastAt) bucket.lastAt = t
      if (hasUsage) {
        bucket.input += usage.inputTokens
        bucket.output += usage.outputTokens
      } else {
        bucket.noUsage += 1
      }
      if (flags.aborted) bucket.aborted += 1
    }
    this.scheduleFlush()
  }

  markBlocked(key, period, now = new Date()) {
    const m = this.model(key, now)
    const t = now.getTime()
    const bucket = m[period] || m.total
    bucket.blocked += 1
    bucket.lastBlockedAt = t
    const limits = this.data.limits[key] || emptyLimits()
    m.lastBlocked = {
      period,
      at: t,
      limit: limits[period] || 0,
      used: (bucket.input || 0) + (bucket.output || 0),
    }
    this.scheduleFlush()
  }

  blockedCount(key, period = 'total') {
    const m = this.data.models[key]
    if (!m) return 0
    const bucket = m[period] || m.total
    return bucket.blocked || 0
  }

  snapshot(now = new Date()) {
    const rows = []
    const keys = new Set([...Object.keys(this.data.models), ...Object.keys(this.data.limits)])
    for (const key of [...keys].sort()) {
      const m = this.data.models[key]
      const [provider, model] = splitKey(key)
      const limits = this.data.limits[key] || emptyLimits()
      let blocked = null
      let warn = null
      if (m) {
        const verdict = this.check(key, now)
        if (verdict && verdict.blocked) blocked = verdict
        else if (verdict && verdict.warn) warn = verdict
      }
      rows.push({
        key,
        provider,
        model,
        limits: { daily: limits.daily || 0, monthly: limits.monthly || 0, total: limits.total || 0 },
        today: m ? m.daily : { ...emptyBucket(), date: dateKey(now) },
        month: m ? m.month : { ...emptyBucket(), month: monthKey(now) },
        total: m ? m.total : emptyBucket(),
        lastAt: m && m.total ? m.total.lastAt || 0 : 0,
        lastBlocked: m ? m.lastBlocked || null : null,
        blocked,
        warn,
        disabled: Boolean(this.data.disabled.keys[key]),
        providerDisabled: Boolean(this.data.disabled.providers[provider]),
      })
    }
    return rows
  }
}

async function collectChunks(iterable) {
  const chunks = []
  try {
    for await (const chunk of iterable) chunks.push(chunk)
    return { chunks, error: null }
  } catch (error) {
    return { chunks, error }
  }
}

/** 自测：拦截（零额外请求成本）、真实调用计数、80% 提醒阈值。 */
async function runSelfTest(ctx, store) {
  const report = { ok: false, at: new Date().toISOString(), steps: {}, notes: [] }
  const llm = ctx.get('llm')
  if (!llm || typeof llm.stream !== 'function') {
    report.error = 'llm service unavailable'
    return report
  }
  let selection = null
  try {
    selection = ctx.get('agentDefaultModel')?.currentSelection?.()
  } catch {
    /* keep fallback */
  }
  const provider = typeof selection?.provider === 'string' ? selection.provider : 'deepseek-account'
  const model = typeof selection?.model === 'string' ? selection.model : 'deepseek-v4-pro'
  const key = keyOf(provider, model)
  const priorLimits = store.limits(key)
  const ping = (text, maxTokens) => ({
    provider,
    model,
    maxTokens,
    messages: [{ role: 'user', content: [{ type: 'text', text }] }],
  })

  // Step 1 — 真实调用 + usage 计数（上限先置为不限）
  store.setLimits(key, emptyLimits())
  const totalsBefore = store.totals(key)
  const c1 = await collectChunks(llm.stream(ping('Reply with the single word: ok', 8)))
  const usageChunk = c1.chunks.find((c) => c && c.type === 'usage')
  const finishChunk = c1.chunks.find((c) => c && c.type === 'finish')
  const totalsAfter = store.totals(key)
  const expectedDelta = usageChunk?.usage
    ? usageChunk.usage.inputTokens + usageChunk.usage.outputTokens
    : 0
  const recordedDelta = totalsAfter.input + totalsAfter.output - (totalsBefore.input + totalsBefore.output)
  const countingPassed =
    c1.error === null &&
    Boolean(usageChunk?.usage) &&
    (finishChunk?.reason?.kind === 'stop' || finishChunk?.reason?.kind === 'max-tokens') &&
    recordedDelta === expectedDelta
  report.steps.counting = {
    passed: countingPassed,
    error: c1.error ? String(c1.error?.message || c1.error) : null,
    usage: usageChunk?.usage || null,
    finish: finishChunk?.reason || null,
    chunkTypes: c1.chunks.map((c) => c?.type),
    recordedDelta,
    expectedDelta,
  }

  // Step 2 — 拦截：把总上限设为「当前已用量」，下一次调用必须在发出前被阻止
  const usedTokens = (() => {
    const t = store.totals(key)
    return t.input + t.output
  })()
  if (usedTokens >= 1) {
    store.setLimits(key, { total: usedTokens })
    const c2 = await collectChunks(llm.stream(ping('Reply with the single word: ok', 8)))
    const ch = c2.chunks[0]
    const after = store.totals(key)
    const afterTokens = after.input + after.output
    const blockedPassed =
      c2.chunks.length === 1 &&
      ch?.type === 'finish' &&
      ch?.reason?.kind === 'error' &&
      ch?.reason?.failure?.code === BLOCK_CODE &&
      afterTokens === usedTokens
    report.steps.block = {
      passed: blockedPassed,
      chunkCount: c2.chunks.length,
      type: ch?.type || null,
      reason: ch?.reason || null,
      usageUnchanged: afterTokens === usedTokens,
      blockedCounter: store.blockedCount(key, 'total'),
      error: c2.error ? String(c2.error?.message || c2.error) : null,
    }
  } else {
    report.steps.block = { passed: false, skipped: true, reason: 'no baseline usage to set a blocking limit against' }
  }

  // Step 3 — 80% 提醒阈值（合成 key，不消耗真实配额，测完即删）
  const dummyKey = keyOf('usage-stats-self-test', 'dummy-model')
  store.setLimits(dummyKey, { daily: 100 })
  const dm = store.model(dummyKey)
  dm.daily.input = 80
  const at80 = store.check(dummyKey)
  dm.daily.input = 100
  const at100 = store.check(dummyKey)
  const warnPassed = at80?.warn === true && at80.period === 'daily' && at100?.blocked === true && at100.period === 'daily'
  report.steps.warn = { passed: warnPassed, at80, at100 }
  store.removeModel(dummyKey)

  // 恢复用户原有上限
  store.setLimits(key, priorLimits)
  store.flush()
  report.ok = countingPassed && report.steps.block?.passed === true && warnPassed
  report.notes.push(
    `counting ping consumed real API tokens on ${provider}/${model}; the totals for that key now include it`,
  )
  return report
}

const sumTokens = (bucket) => (bucket && typeof bucket === 'object' ? (bucket.input || 0) + (bucket.output || 0) : 0)

/** 组装 /usage-stats/overview 的完整载荷（分组 + 行 + 脱敏提供商元信息）。 */
async function buildOverview(ctx, store, catalogs, refresh, lang) {
  const rows = store.snapshot()
  const meta = await buildProviderMeta(ctx, catalogs, refresh)
  // 目录行只用于展示与设置。浏览面板不会在 usage.json 中创建模型记录。
  const tracked = new Set(rows.map((r) => r.key))
  const catalog = new Set(Object.keys(store.data.disabled.keys))
  for (const m of meta.values()) {
    for (const id of m.modelIds || []) catalog.add(keyOf(m.provider, id))
  }
  for (const key of catalog) {
    if (tracked.has(key)) continue
    const [provider, model] = splitKey(key)
    rows.push({
      key, provider, model, today: emptyBucket(), month: emptyBucket(), total: emptyBucket(),
      limits: store.limits(key), lastAt: 0, blocked: null, warn: null,
      disabled: Boolean(store.data.disabled.keys[key]),
      providerDisabled: Boolean(store.data.disabled.providers[provider]),
    })
  }
  for (const row of rows) {
    row.tracked = Object.hasOwn(store.data.models, row.key)
    row.selected = meta.get(row.provider)?.selected.has(row.model) || false
  }
  const providerSet = new Set([...meta.keys(), ...rows.map((r) => r.provider)])
  const disabledProviders = { ...store.data.disabled.providers }
  const groups = []
  for (const provider of [...providerSet].sort()) {
    const m = meta.get(provider) || {
      provider,
      name: provider,
      auth: 'custom',

      declared: false,
    }
    const members = rows.filter((r) => r.provider === provider)
    groups.push({
      provider,
      name: m.name,
      auth: m.auth,
      credentialName: m.credentialName,
      active: Boolean(m.active),
      declared: m.declared,
      today: members.reduce((acc, r) => acc + sumTokens(r.today), 0),
      month: members.reduce((acc, r) => acc + sumTokens(r.month), 0),
      total: members.reduce((acc, r) => acc + sumTokens(r.total), 0),
      models: members.length,
      calls: members.reduce((acc, r) => acc + (r.total ? r.total.calls || 0 : 0), 0),
      blocked: members.reduce(
        (acc, r) => acc + (r.total ? (r.total.blocked || 0) + (r.total.disabledBlocked || 0) : 0),
        0,
      ),
      disabledProvider: Boolean(disabledProviders[provider]),
      disabledModels: members.filter((r) => r.disabled).length,
      hasUsage: members.some((r) => r.tracked),
    })
  }
  return {
    ok: true,
    generatedAt: Date.now(),
    dataFile: store.file,
    note: languages[lang].ui.coverage + ' ' + languages[lang].ui.privacy,
    groups,
    rows,
    disabledProviders,
  }
}

// Registry IDs, configuration keys and recorded stream IDs share the same namespace.
async function buildProviderMeta(ctx, catalogs, refresh = false) {
  const llm = ctx.get('llm')
  const meta = new Map()
  const ensure = (id) => {
    if (!meta.has(id)) meta.set(id, {
      provider: id, name: id, auth: 'custom', modelIds: new Set(), selected: new Set(),
    })
    return meta.get(id)
  }
  const records = configuration(ctx)
  const byId = new Map(records.map((r) => [r.entry?.options?.id ?? r.entry?.id, r]))
  function addConfig(m, pc) {
    if (!pc || typeof pc !== 'object') return
    m.declared = true
    if (pc.displayName) m.name = pc.displayName
    if (pc.apiKeyEnv || Object.hasOwn(pc, 'apiKey')) {
      m.auth = 'api-key'
      m.credentialName = m.provider
    }
    for (const item of Array.isArray(pc.models) ? pc.models : []) {
      const id = typeof item === 'string' ? item : item?.id
      if (typeof id === 'string' && id) m.modelIds.add(id)
    }
  }
  for (const entry of llm?.listConfigurableProviders?.() || []) {
    if (!entry || typeof entry.provider !== 'string') continue
    const m = ensure(entry.provider)
    m.name = entry.displayName || m.provider
    if (entry.nativeAuth?.oauth) m.auth = 'account'
    else if (entry.nativeAuth?.env?.length) m.auth = 'api-key'
    // DSH exposes both nested provider maps and standalone settings namespaces.
    const record = byId.get(entry.settingsNs)
    if (!record || !Array.isArray(entry.settingsPath)) continue
    const atPath = (root) => entry.settingsPath.reduce((value, key) => value?.[key], root)
    const inherited = atPath(record.inherited)
    const override = atPath(record.override)
    if (inherited || override) addConfig(m, { ...inherited, ...override })
  }
  for (const [id, rec] of byId) {
    if (id !== 'llm-pi-ai' && id !== 'include:llm-pi-ai' &&
        rec.entry?.options?.name !== '@deepseek-ai/dsh-llm-pi-ai') continue
    const inherited = rec.inherited?.providers || {}
    const override = rec.override?.providers || {}
    for (const pid of new Set([...Object.keys(inherited), ...Object.keys(override)])) {
      addConfig(ensure(pid), { ...inherited[pid], ...override[pid] })
    }
  }

  const active = llm?.listProviders?.() || []
  const activeIds = new Set(active.map((p) => p.id))
  for (const id of catalogs.keys()) if (!activeIds.has(id)) catalogs.delete(id)
  await Promise.all(active.map(async (provider) => {
    if (typeof provider?.id !== 'string') return
    const m = ensure(provider.id)
    m.active = true
    if (m.name === m.provider && provider.name) m.name = provider.name
    if (provider.id === 'deepseek-account') m.auth = 'account'
    if (m.auth === 'api-key') m.credentialName = provider.id
    if (!llm.listModels) return
    let cached = catalogs.get(provider.id)
    if (!cached || refresh || cached.expires <= Date.now()) {
      // Keep polling local usage cheap. An explicit refresh always queries the adapter.
      const ids = Promise.resolve().then(() => llm.listModels(provider.id))
        .then((models) => models.filter((model) => model.provider === provider.id && typeof model.id === 'string').map((model) => model.id))
        .catch(() => [])
      cached = { ids, expires: Date.now() + 60000 }
      catalogs.set(provider.id, cached)
    }
    for (const id of await cached.ids) m.modelIds.add(id)
  }))
  const selected = []
  for (const [id, record] of byId) {
    const config = { ...record.inherited, ...record.override }
    if (id === 'agent-default-model') selected.push(config)
    if (id === 'subagent-model-selection-settings' && config.enabled !== false && Array.isArray(config.allowedModels)) {
      selected.push(...config.allowedModels)
    }
  }
  for (const item of selected) {
    const m = meta.get(item?.provider)
    if (!m || (!m.declared && !m.active) || typeof item.model !== 'string') continue
    m.modelIds.add(item.model)
    m.selected.add(item.model)
  }
  return meta
}

export function apply(ctx, config = {}) {
  const dataDir = resolveDataDir(ctx)
  const store = new UsageStore(dataDir)
  try {
    ctx.logger?.info?.(`[dsh-usage-stats] local store: ${store.file}`)
  } catch {
    /* logging is best-effort */
  }

  // ---------- 请求前拦截 + 用量统计 ----------
  const catalogs = new Map()
  let browserLanguage = Intl.DateTimeFormat().resolvedOptions().locale
  const hostLanguage = () => configuredLanguage(ctx, browserLanguage)
  const requestLanguage = (req) => normalizeLanguage(req.headers?.['x-sentinel-language'] || hostLanguage())
  const warned = new Set()
  const logWarnOnce = (key, verdict) => {
    const stamp = `${key}|${verdict.period}|${dateKey(new Date())}`
    if (warned.has(stamp)) return
    warned.add(stamp)
    try {
      const [provider, model] = splitKey(key)
      const lang = hostLanguage()
      ctx.logger?.warn?.(translate(lang, 'warn', { provider, model, period: languages[lang].ui[verdict.period + 'Limit'],
        percent: Math.floor(verdict.ratio * 100), used: verdict.used, limit: verdict.limit }))
    } catch {
      /* ignore */
    }
  }

  ctx.on('llm/stream', function (options, next) {
    const provider = options && typeof options.provider === 'string' ? options.provider : 'unknown'
    const model = options && typeof options.model === 'string' ? options.model : 'unknown'
    const key = keyOf(provider, model)
    // 禁用检查（提供商级 / 模型级）：请求发出前直接拦截
    let disabledBy = null
    try {
      disabledBy = store.disabledState(provider, model)
    } catch {
      /* fail-open */
    }
    if (disabledBy) {
      try {
        store.markDisabledBlock(key, disabledBy)
      } catch {
        /* counting is best-effort */
      }
      const message = translate(hostLanguage(), disabledBy === 'provider' ? 'providerDisabled' : 'modelDisabled', { provider, model })
      return (async function* () {
        yield {
          type: 'finish',
          reason: {
            kind: 'error',
            failure: { message, code: 'usage-model-disabled' },
          },
        }
      })()
    }
    let verdict = null
    try {
      verdict = store.check(key)
    } catch (error) {
      // 拦截检查自身出错时放行（fail-open），并记录日志，避免因插件故障封死所有调用
      try {
        ctx.logger?.error?.(`[dsh-usage-stats] limit check failed: ${error?.message || error}`)
      } catch {
        /* ignore */
      }
    }
    if (verdict && verdict.blocked) {
      try {
        store.markBlocked(key, verdict.period)
      } catch {
        /* counting is best-effort */
      }
      const lang = hostLanguage()
      const message = translate(lang, 'quota', { provider, model, used: verdict.used, limit: verdict.limit,
        period: languages[lang].ui[verdict.period + 'Limit'] })
      return (async function* () {
        yield {
          type: 'finish',
          reason: {
            kind: 'error',
            failure: { message, code: BLOCK_CODE },
          },
        }
      })()
    }
    if (verdict && verdict.warn) {
      logWarnOnce(key, verdict)
    }

    const signal = options && options.signal
    let aborted = false
    const onAbort = () => {
      aborted = true
    }
    if (signal && typeof signal.addEventListener === 'function') {
      signal.addEventListener('abort', onAbort, { once: true })
    }
    return (async function* () {
      let usage = null
      try {
        for await (const chunk of next()) {
          if (chunk && chunk.type === 'usage') usage = chunk.usage
          yield chunk
        }
      } finally {
        if (signal && typeof signal.removeEventListener === 'function') {
          signal.removeEventListener('abort', onAbort)
        }
        try {
          store.record(key, usage, { aborted: aborted || (signal ? signal.aborted === true : false) })
        } catch {
          /* counting is best-effort */
        }
      }
    })()
  })

  // ---------- 浏览器路由 ----------
  let admit
  ctx.inject(['connection:authentication'], (providerCtx) => {
    const connection = providerCtx?.get?.('connection')
    if (!connection || typeof connection.admit !== 'function') return
    admit = (req) => {
      try {
        const verdict = connection.admit.call(connection, req)
        return !(verdict !== null && typeof verdict === 'object' && 'rejection' in verdict)
      } catch {
        return false
      }
    }
  })
  const fence = (req) => (admit === undefined ? false : admit(req))

  const sendJson = (res, status, payload) => {
    try {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(JSON.stringify(payload))
    } catch {
      /* response already closed */
    }
  }
  const readJsonBody = (req) =>
    new Promise((resolve) => {
      let body = ''
      let over = false
      req.on('data', (chunk) => {
        if (over) return
        body += chunk
        if (body.length > MAX_BODY_BYTES) {
          over = true
          body = ''
        }
      })
      req.on('end', () => {
        if (over) return resolve(null)
        try {
          resolve(JSON.parse(body || '{}'))
        } catch {
          resolve(null)
        }
      })
    })
  const guarded = (handler) => (req, res) => {
    if (!fence(req)) return sendJson(res, 403, { ok: false, error: 'forbidden' })
    return handler(req, res)
  }
  const register = (route, label) => ctx.effect(() => ctx.webServer.register(route), label)
  const normBodyLimit = (value) => {
    if (typeof value === 'number') return normLimit(value)
    if (typeof value === 'string') {
      const n = Number(value.trim())
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
    }
    return 0
  }

  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/overview',
      handler: guarded(async (req, res) => {
        if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const lang = requestLanguage(req)
        if (req.headers?.['x-sentinel-language']) browserLanguage = lang
        sendJson(res, 200, await buildOverview(ctx, store, catalogs, req.headers?.['x-sentinel-refresh'] === '1', lang))
      }),
    },
    'dsh-usage-stats: overview route',
  )

  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/limits',
      handler: guarded(async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const body = await readJsonBody(req)
        const provider = typeof body?.provider === 'string' ? body.provider.trim() : ''
        const model = typeof body?.model === 'string' ? body.model.trim() : ''
        if (!provider || !model) return sendJson(res, 400, { ok: false, error: 'provider and model are required' })
        const limits = store.setLimits(keyOf(provider, model), {
          daily: normBodyLimit(body.daily),
          monthly: normBodyLimit(body.monthly),
          total: normBodyLimit(body.total),
        })
        store.flush()
        sendJson(res, 200, { ok: true, limits })
      }),
    },
    'dsh-usage-stats: limits route',
  )

  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/clear',
      handler: guarded(async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const body = await readJsonBody(req)
        const provider = typeof body?.provider === 'string' ? body.provider.trim() : ''
        const model = typeof body?.model === 'string' ? body.model.trim() : ''
        if (!provider || !model) return sendJson(res, 400, { ok: false, error: 'provider and model are required' })
        store.clearStats(keyOf(provider, model))
        store.flush()
        sendJson(res, 200, { ok: true })
      }),
    },
    'dsh-usage-stats: clear route',
  )

  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/disable',
      handler: guarded(async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const body = await readJsonBody(req)
        const provider = typeof body?.provider === 'string' ? body.provider.trim() : ''
        const model = typeof body?.model === 'string' ? body.model.trim() : ''
        const enabled = body?.enabled === true
        if (!provider) return sendJson(res, 400, { ok: false, error: 'provider is required' })
        if (model) {
          store.setModelDisabled(keyOf(provider, model), !enabled)
        } else {
          store.setProviderDisabled(provider, !enabled)
        }
        store.flush()
        sendJson(res, 200, { ok: true, provider, model: model || null, enabled })
      }),
    },
    'dsh-usage-stats: disable route',
  )

  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/batch',
      handler: guarded(async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const body = await readJsonBody(req)
        const { provider, models, action, period, limit } = body || {}
        const validId = (id) => typeof id === 'string' && id.length > 0 && id === id.trim()
        if (!validId(provider) || provider.includes('|') || !Array.isArray(models) ||
            !models.length || !models.every(validId) ||
            !['limit', 'clear', 'enable', 'disable'].includes(action) ||
            (action === 'limit' && (!Object.hasOwn(emptyLimits(), period) || !Number.isSafeInteger(limit) || limit <= 0))) {
          return sendJson(res, 400, { ok: false, error: 'invalid batch' })
        }
        const ids = new Set(models)
        const overview = await buildOverview(ctx, store, catalogs, false, requestLanguage(req))
        const known = new Set(overview.rows.filter((row) => row.provider === provider).map((row) => row.model))
        if ([...ids].some((id) => !known.has(id))) {
          return sendJson(res, 400, { ok: false, error: 'unknown model in batch' })
        }
        for (const model of ids) {
          const key = keyOf(provider, model)
          if (action === 'limit') store.setLimits(key, { ...store.limits(key), [period]: limit })
          else if (action === 'clear') store.setLimits(key, emptyLimits())
          else store.setModelDisabled(key, action === 'disable')
        }
        store.flush()
        sendJson(res, 200, { ok: true, count: ids.size })
      }),
    },
    'dsh-usage-stats: batch rules route',
  )

  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/export.csv',
      handler: guarded((req, res) => {
        if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const esc = (v) => {
          const s = String(v ?? '')
          return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
        }
        const lang = requestLanguage(req)
        const pack = languages[lang]
        const lines = [pack.csv.map(esc).join(',')]
        for (const r of store.snapshot()) {
          const verdict = r.blocked || r.warn
          const status = r.disabled || r.providerDisabled ? pack.ui.off : verdict
            ? translate(lang, r.blocked ? 'csvBlocked' : 'csvWarn', { period: pack.ui[verdict.period + 'Limit'] }) : pack.ui.normal
          const sum = (b) => (b.input || 0) + (b.output || 0)
          lines.push(
            [
              r.provider, r.model,
              r.today.input, r.today.output, sum(r.today), r.today.calls, r.today.noUsage, r.today.blocked,
              r.month.input, r.month.output, sum(r.month), r.month.calls,
              r.total.input, r.total.output, sum(r.total), r.total.calls, r.total.noUsage, r.total.blocked,
              r.lastAt ? new Date(r.lastAt).toISOString() : '',
              r.limits.daily || '', r.limits.monthly || '', r.limits.total || '',
              status,
            ]
              .map(esc)
              .join(','),
          )
        }
        const csv = `\uFEFF${lines.join('\r\n')}`
        try {
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="token-sentinel.csv"',
            'Cache-Control': 'no-store',
          })
          res.end(csv)
        } catch {
          /* ignore */
        }
      }),
    },
    'dsh-usage-stats: export route',
  )

  // 自测端点：仅当标记文件存在、请求来自本机回环且无浏览器 Sec-Fetch 头时可用。
  register(
    {
      auth: 'anonymous',
      kind: 'exact',
      path: '/usage-stats/selftest',
      handler: async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method not allowed' })
        const socket = req.socket || {}
        const remote = String(socket.remoteAddress || '')
        const loopbackAddr = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1'
        const host = String(req.headers.host || '')
        const loopbackHost = host.startsWith('127.0.0.1') || host.startsWith('localhost') || host.startsWith('[::1]')
        const browserCall = req.headers['sec-fetch-mode'] !== undefined
        if (!loopbackAddr || !loopbackHost || browserCall || !existsSync(store.marker)) {
          return sendJson(res, 404, { ok: false, error: 'not found' })
        }
        const body = await readJsonBody(req)
        const llm = ctx.get('llm')
        if (!llm || typeof llm.stream !== 'function') {
          return sendJson(res, 503, { ok: false, error: 'llm service unavailable' })
        }
        if (body?.action === 'run') {
          const report = await runSelfTest(ctx, store)
          return sendJson(res, 200, report)
        }
        if (body?.action === 'block-check') {
          // 零污染拦截自测：使用合成 provider/model，不消耗真实配额、
          // 不改动真实统计（dummy 记录测完即删）。
          const dummyKey = keyOf('usage-stats-self-test', 'dummy-model')
          store.setLimits(dummyKey, { total: 100 })
          const dm = store.model(dummyKey)
          dm.total.input = 100
          const result = await collectChunks(
            llm.stream({
              provider: 'usage-stats-self-test',
              model: 'dummy-model',
              messages: [{ role: 'user', content: [{ type: 'text', text: 'ping' }] }],
            }),
          )
          const ch = result.chunks[0]
          const passed =
            result.chunks.length === 1 &&
            ch?.type === 'finish' &&
            ch?.reason?.kind === 'error' &&
            ch?.reason?.failure?.code === BLOCK_CODE
          store.removeModel(dummyKey)
          store.flush()
          return sendJson(res, 200, {
            ok: passed,
            block: {
              passed,
              chunkCount: result.chunks.length,
              code: ch?.reason?.failure?.code || null,
              error: result.error ? String(result.error?.message || result.error) : null,
            },
          })
        }
        if (body?.action === 'disable-check') {
          // 零污染禁用自测：合成 provider/model；验证禁用拦截、中文提示、
          // 持久化写入与重新启用后恢复。
          const dummyKey = keyOf('usage-stats-self-test', 'dummy-model')
          store.setModelDisabled(dummyKey, true)
          store.flush()
          let persistedToFile = false
          try {
            const onDisk = JSON.parse(readFileSync(store.file, 'utf8'))
            persistedToFile = Boolean(onDisk?.disabled?.keys?.[dummyKey])
          } catch {
            persistedToFile = false
          }
          const r1 = await collectChunks(
            llm.stream({
              provider: 'usage-stats-self-test',
              model: 'dummy-model',
              messages: [{ role: 'user', content: [{ type: 'text', text: 'ping' }] }],
            }),
          )
          const ch1 = r1.chunks[0]
          const disabledBlocked =
            r1.chunks.length === 1 &&
            ch1?.type === 'finish' &&
            ch1?.reason?.kind === 'error' &&
            ch1?.reason?.failure?.code === 'usage-model-disabled' &&
            Boolean(ch1.reason.failure.message)
          store.setModelDisabled(dummyKey, false)
          const r2 = await collectChunks(
            llm.stream({
              provider: 'usage-stats-self-test',
              model: 'dummy-model',
              messages: [{ role: 'user', content: [{ type: 'text', text: 'ping' }] }],
            }),
          )
          const ch2 = r2.chunks[0]
          const blockedAgain =
            r2.chunks.length === 1 &&
            ch2?.type === 'finish' &&
            ch2?.reason?.kind === 'error' &&
            (ch2?.reason?.failure?.code === 'usage-model-disabled' || ch2?.reason?.failure?.code === BLOCK_CODE)
          const reEnabled = !blockedAgain
          store.removeModel(dummyKey)
          store.flush()
          return sendJson(res, 200, {
            ok: disabledBlocked && reEnabled,
            steps: {
              disabledBlocked,
              message: ch1?.reason?.failure?.message || null,
              persistedToFile,
              reEnabled,
              secondCallError: r2.error ? String(r2.error?.message || r2.error) : null,
            },
          })
        }
        if (body?.action === 'providers') {
          const meta = await buildProviderMeta(ctx, catalogs, true)
          const list = [...meta.values()].map((m) => ({
            provider: m.provider,
            name: m.name,
            auth: m.auth,
            credentialName: m.credentialName,
          }))
          return sendJson(res, 200, { ok: true, providers: list })
        }
        if (body?.action === 'overview-dry') {
          return sendJson(res, 200, await buildOverview(ctx, store, catalogs, true, requestLanguage(req)))
        }
        return sendJson(res, 400, { ok: false, error: 'unknown action' })
      },
    },
    'dsh-usage-stats: self-test route',
  )
}
