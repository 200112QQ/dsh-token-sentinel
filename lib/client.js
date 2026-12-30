// Generated from client.js and locale/*.json by npm run build.
window.__ModuleLoader__.load({
  id: 'dsh-usage-stats',
  factory: (require) => {
    const React = require('react')
    const { useState, useEffect, useMemo, useCallback } = React
    const h = React.createElement

    const dictionaries = {
      en: {"meta":{"title":"Token Sentinel","description":"Track local token usage by provider and model, discover configured models, and enforce limits and switches before dispatch.","detail":"docs/DETAIL.md"},"ui":{"progress":"{percent}% · {remaining} left","progressFull":"{percent}% · {remaining} left · Limit reached","usedLimit":"{used} used / {limit} limit","editTitle":"Set limits · {model}","warning":"{period} at {percent}%","exactUsage":"Exact tokens: today {today} · month {month} · total {total}","lastCall":"Last call: {time}","missingUsage":"{count} calls returned no usage and do not count toward limits.","credential":"Credential · {name}","exact":"Exact: {value}","confirmClear":"Reset usage for {provider} / {model}? This cannot be undone. Limits and switches will be preserved.","modelSwitch":"Enable {name}","providerSwitch":"Enable all models for {name}","dailyLimit":"Daily limit","monthlyLimit":"Monthly limit","totalLimit":"Lifetime limit","limitHint":"Blank or 0 means unlimited. Changes apply on save.","cancel":"Cancel","save":"Save","providerOff":"Provider disabled","off":"Disabled","on":"Enabled","reached":"Limit reached","normal":"Active","todayUsed":"Today: ","monthInline":" tokens · Month: ","totalInline":" · Total: ","input":"Input: ","output":"Output: ","callsInline":"Calls: ","blocksInline":"Blocked: ","unlimited":"Unlimited","edit":"Set limits","reset":"Reset usage","account":"Account sign-in","apiKey":"API key","custom":"Custom","providerOn":"Provider enabled","today":"Today","month":"Month","total":"All time","models":"Models","calls":"Calls","blocks":"Blocked","refresh":"Refresh","export":"Export CSV","sumToday":"Tokens today","sumMonth":"Tokens this month","sumTotal":"Lifetime tokens","sumCalls":"Total calls","tracked":"Tracked models","disabledCount":"Disabled models","search":"Search providers or models","searchHint":"Search providers or models…","sort":"Sort models","defaultSort":"Default order","sortToday":"Highest usage today","sortMonth":"Highest usage this month","sortTotal":"Highest lifetime usage","showAll":"Show all providers","loading":"Loading…","noMatches":"No matching providers or models.","coverage":"Only calls through DSH are counted; check your provider dashboard for the full total. Limits are checked before dispatch from locally recorded usage and are not an absolute spending cap: large or concurrent requests and missing usage data can exceed them.","privacy":"Usage stays on this device. No full API keys are stored. Calls without usage are counted separately.","more":"Show more models ({shown}/{total})","emptyProvider":"No models listed yet. A model appears here after its first call.","requestFailed":"Request failed. Refresh and try again.","batchOpen":"Batch settings","batchExit":"Exit batch mode","batchCount":"Current results: {count} of {total} models selected","batchAll":"Select all","batchInvert":"Invert selection","batchUsed":"Select used only","batchUnlimited":"Select unlimited only","batchPeriod":"Limit period","batchValue":"Limit amount","batchApply":"Apply limit","batchClear":"Clear limits","batchEnable":"Enable selected","batchDisable":"Disable selected","batchProviderOff":"Turn on the provider switch before enabling individual models.","batchSuccess":"Updated {count} models.","batchError":"Batch request failed. Refresh and try again.","batchConfirm":"Confirm batch action","batchConfirm_limit":"Set the {period} to {limit} tokens for {count} models in {provider}?","batchConfirm_clear":"Clear daily, monthly and lifetime limits for {count} models in {provider}?","batchConfirm_enable":"Enable {count} models in {provider}? Existing limits will still apply.","batchConfirm_disable":"Disable {count} models in {provider}? Future requests will be blocked before dispatch.","batchSelectModel":"Select {name}","limitUnit0":"1","limitUnit3":"K","limitUnit4":"10K","limitUnit5":"100K","limitUnit6":"M","limitUnit7":"10M","limitUnit8":"100M","limitUnitFor":"Unit for {label}","limitPreview":"= {value} tokens","limitInvalid":"Enter a valid amount that converts to whole tokens."}},
      'zh-CN': {"meta":{"title":"用量哨兵","description":"按提供商和模型统计本地用量，自动发现已配置模型，在请求前执行上限和禁用规则。","detail":"docs/DETAIL.md"},"ui":{"progress":"{percent}% · 还剩 {remaining}","progressFull":"{percent}% · 还剩 {remaining} · 已达上限","usedLimit":"已用 {used} / 上限 {limit}","editTitle":"设置上限 · {model}","warning":"{period}已用 {percent}%","exactUsage":"精确用量：今日 {today} · 本月 {month} · 累计 {total}","lastCall":"最后调用：{time}","missingUsage":"{count} 次调用未返回用量，未计入上限","credential":"凭据配置 · {name}","exact":"精确 {value}","confirmClear":"确定清零 {provider} / {model} 的统计？此操作不可撤销。模型的上限与开关将保留。","modelSwitch":"{name} 启用开关","providerSwitch":"{name} 全部模型启用开关","dailyLimit":"每日上限","monthlyLimit":"每月上限","totalLimit":"累计上限","limitHint":"留空或 0 = 不限；保存后立即生效","cancel":"取消","save":"保存","providerOff":"提供商已禁用","off":"已禁用","on":"已启用","reached":"已达上限","normal":"正常","todayUsed":"今日已用 ","monthInline":" tokens · 本月 ","totalInline":" · 累计 ","input":"输入 ","output":"输出 ","callsInline":"调用 ","blocksInline":"被拦截 ","unlimited":"未设上限","edit":"设置上限","reset":"清零统计","account":"账号登录","apiKey":"密钥认证","custom":"自定义","providerOn":"提供商已启用","today":"今日","month":"本月","total":"累计","models":"模型","calls":"调用","blocks":"被拦截","refresh":"刷新","export":"导出 CSV","sumToday":"今日总用量","sumMonth":"本月总用量","sumTotal":"累计总用量","sumCalls":"总调用次数","tracked":"已跟踪模型数","disabledCount":"已禁用模型数","search":"搜索提供商或模型","searchHint":"搜索提供商或模型…","sort":"模型排序","defaultSort":"默认排序","sortToday":"今日用量从高到低","sortMonth":"本月用量从高到低","sortTotal":"累计用量从高到低","showAll":"显示全部提供商","loading":"加载中…","noMatches":"暂无匹配的提供商或模型。","coverage":"只统计经过 DSH 的调用，服务商控制台才是总账。上限按本地已记录用量在请求前检查，不是绝对费用封顶：单次大请求、并发、未返回用量都可能超过设定值。","privacy":"数据仅存本地，不含完整 API Key。未返回用量的调用单独计数。","more":"显示更多模型（{shown}/{total}）","emptyProvider":"尚无可列出的模型。首次调用后会出现在这里。","requestFailed":"请求失败，请刷新后重试。","batchOpen":"批量设置","batchExit":"退出批量模式","batchCount":"当前筛选结果：已选 {count} / {total} 个模型","batchAll":"全选","batchInvert":"反选","batchUsed":"只选已用过的","batchUnlimited":"只选未设上限的","batchPeriod":"上限周期","batchValue":"上限数值","batchApply":"应用上限","batchClear":"清除上限","batchEnable":"批量启用","batchDisable":"批量禁用","batchProviderOff":"请先打开提供商总开关，再启用单个模型。","batchSuccess":"已更新 {count} 个模型。","batchError":"批量请求失败，请刷新后重试。","batchConfirm":"确认批量操作","batchConfirm_limit":"将 {provider} 的 {count} 个模型的{period}统一设为 {limit} tokens。","batchConfirm_clear":"清除 {provider} 的 {count} 个模型的每日、每月和累计上限？","batchConfirm_enable":"启用 {provider} 的 {count} 个模型？已有上限仍会生效。","batchConfirm_disable":"禁用 {provider} 的 {count} 个模型？后续请求将在发出前拦截。","batchSelectModel":"选择 {name}","limitUnit0":"个","limitUnit3":"千","limitUnit4":"万","limitUnit5":"十万","limitUnit6":"百万","limitUnit7":"千万","limitUnit8":"亿","limitUnitFor":"{label}的单位","limitPreview":"= {value} tokens","limitInvalid":"请输入可换算为整数 tokens 的有效数值。"}},
    }
    let locale
    const language = () => /^zh(?:-|$)/i.test(locale.getSnapshot().active) ? 'zh-CN' : 'en'
    const subscribe = (refresh) => locale.subscribe(refresh)
    const t = (key, values = {}) => dictionaries[language()].ui[key]
      .replace(/\{(\w+)\}/g, (_, field) => String(values[field]))
    const panelTitle = () => dictionaries[language()].meta.title


    const CSS = `
.us-root{--ink:#183047;--muted:#536b7c;--line:#c8d7df;--brand:#146b70;--ok:#188566;--warn:#d59b10;--err:#be424b;color:var(--ink);background:#eef3f5;height:100%;width:100%;min-width:0;overflow:auto;overscroll-behavior:contain;font:13px/1.5 system-ui,"Microsoft YaHei",sans-serif;overflow-wrap:anywhere;color-scheme:light}
.us-root,.us-root *{box-sizing:border-box}
.us-pad{padding:clamp(12px,2.4vw,30px);max-width:1500px;margin:auto}
.us-head,.us-toolbar,.us-m-head,.us-m-foot,.us-p-head,.us-modal-foot,.us-edit-row,.us-p-switch{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.us-head{margin-bottom:16px}.us-title{font-size:clamp(18px,2vw,25px);font-weight:730;letter-spacing:.02em}
.us-spacer{flex:1}
.us-root button,.us-root input,.us-root select{font:inherit}
.us-btn,.us-search,.us-select,.us-edit-row input,.us-edit-row select{border:1px solid #b5c9d2;border-radius:8px;background:white;color:var(--ink);padding:6px 11px;min-width:0;max-width:100%}
.us-btn{cursor:pointer;font-weight:550}.us-btn:hover,.us-root .us-disclosure:hover{color:var(--brand);background:#edf6f5}
.us-btn.primary{background:var(--brand);border-color:var(--brand);color:white}.us-btn.danger{color:#a2313d}
.us-root :focus-visible{outline:2px solid #1c7787;outline-offset:2px}.us-root button:disabled{opacity:.55;cursor:default}
.us-error{color:#a2313d;background:#fff1f1;border:1px solid #edb7bc;padding:8px 12px;border-radius:8px;margin-bottom:12px}
.us-sum-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(118px,100%),1fr));gap:9px;margin-bottom:16px}
.us-sum-card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:11px 13px;box-shadow:0 2px 5px #25486008}
.us-sum-card:first-child{background:#e4f4ef;border-color:#96c6b8}.us-sum-label,.us-sum-exact,.us-muted,.us-m-exact,.us-m-last,.us-footer,.us-empty-sm{color:var(--muted)}
.us-sum-label{font-size:12px;font-weight:550}.us-sum-value,.us-big-num{font-size:23px;line-height:1.35;font-weight:720;font-variant-numeric:tabular-nums}
.us-sum-exact,.us-m-exact,.us-muted,.us-m-last{font-size:11px}
.us-toolbar{margin-bottom:12px}.us-search{flex:1 1 160px;max-width:330px}
.us-groups{display:grid;gap:14px}.us-provider-card{border:1px solid #b6cbd2;border-radius:14px;background:#f8fbfc;overflow:hidden;min-width:0;box-shadow:0 2px 5px #2548600a}
.us-provider-card.off,.us-model-row.off{border-color:#db9ba1}
.us-p-head{padding:12px 16px 5px}.us-disclosure{display:flex;flex:1;align-items:center;flex-wrap:wrap;gap:8px;text-align:left;min-width:0;background:transparent;border:0;color:var(--ink);cursor:pointer;padding:3px 0}
.us-chevron{font-size:14px;color:var(--brand);width:14px}.us-p-name{font-size:17px;font-weight:700}
.us-id{font:11px ui-monospace,Consolas,monospace;color:var(--muted)}.us-badge,.us-tag,.us-no-limit{display:inline-block;max-width:100%;font-size:11px;border-radius:6px;padding:2px 7px;font-weight:550}
.us-badge,.us-no-limit{background:#e7eff2;color:#435d6b}.us-badge.key,.us-tag.ok{background:#dcefe8;color:#17644e}
.us-tag.warn{background:#fff0ba;color:#795700}.us-tag.err{background:#fbe3e5;color:#9c2937}
.us-p-agg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(95px,100%),1fr));gap:8px;padding:5px 16px 12px;color:var(--muted);font-size:12px}
.us-p-agg b{color:var(--ink);margin-left:3px}.us-exact{display:block;font-size:10px;color:var(--muted);font-variant-numeric:tabular-nums}
.us-p-switch{gap:6px;color:var(--muted);font-size:12px}
.us-p-models{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(285px,100%),1fr));gap:10px;padding:12px;background:#eaf1f3;border-top:1px solid var(--line)}
.us-model-row{min-width:0;background:#fff;border:1px solid var(--line);border-radius:11px;padding:13px;display:flex;flex-direction:column;gap:7px}
.us-model-name{font-size:16px;font-weight:700}.us-m-big,.us-m-stats{color:var(--muted);font-size:12px}.us-big-num{color:var(--ink)}.us-m-stats{display:flex;flex-wrap:wrap;gap:4px 12px}
.us-no-limit{align-self:flex-start}.us-no-usage{font-size:11px;color:#795700}
.us-m-foot{margin-top:auto;border-top:1px solid #e2eaed;padding-top:9px}.us-m-foot .us-btn{font-size:12px}
.us-switch{position:relative;width:35px;height:20px;flex:none;padding:0;background:#62727c;border:1px solid transparent;border-radius:999px;cursor:pointer}
.us-switch.on{background:var(--ok)}.us-switch-knob{display:block;position:absolute;left:2px;top:2px;width:14px;height:14px;background:white;border-radius:50%}.us-switch.on .us-switch-knob{left:17px}
.us-bars,.us-modal-grid,.us-edit-field{display:grid;gap:8px}.us-bar-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 10px;font-size:12px;margin-bottom:3px}
.us-bar{height:8px;border-radius:6px;background:#dfe8eb;overflow:hidden}.us-bar i{display:block;height:100%;background:var(--ok);border-radius:inherit}.us-bar.warn i{background:var(--warn)}.us-bar.err i{background:var(--err)}.us-bar-text.err{color:var(--err);font-weight:650}
.us-empty,.us-empty-sm,.us-more{padding:12px;text-align:center}.us-footer{display:grid;gap:2px;margin-top:16px;font-size:11px}
.us-modal-backdrop{position:fixed;inset:0;display:grid;place-items:center;padding:16px;background:#13293366;z-index:1000}
.us-modal{width:min(100%,430px);max-height:100%;overflow:auto;border:1px solid var(--line);border-radius:14px;background:#fff;padding:18px;box-shadow:0 12px 48px #172f4540}
.us-batch{padding:12px 16px;border-top:1px solid var(--line);background:#e9f5f3;display:grid;gap:8px}.us-batch-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.us-limit-amount{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}.us-limit-amount input{width:112px}.us-limit-amount output{font-variant-numeric:tabular-nums}.us-limit-amount [aria-invalid=true]{border-color:var(--err)}.us-batch-status{min-height:1.5em;color:var(--brand)}.us-modal-title{font-size:16px;font-weight:700;margin-bottom:12px}.us-modal-foot{margin-top:14px}.us-edit-row input{flex:1}.us-edit-field{gap:3px}
`
    const formats = new Map()
    function formatters() {
      const lang = language()
      if (!formats.has(lang)) formats.set(lang, {
        compact: new Intl.NumberFormat(lang, { notation: 'compact', minimumFractionDigits: 1, maximumFractionDigits: 1 }),
        exact: new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }),
        date: new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }),
      })
      return formats.get(lang)
    }
    const fmtExact = (n) => formatters().exact.format(n)
    const fmt = (n) => n >= (language() === 'en' ? 1000 : 10000) ? formatters().compact.format(n) : fmtExact(n)
    const fmtDate = (ms) => ms ? formatters().date.format(ms) : '—'

    const tokens = (b) => (b && typeof b === 'object' ? (b.input || 0) + (b.output || 0) : 0)

    function PanelIcon(props) {
      const size = props && props.size ? props.size : 20
      const active = !!(props && props.active)
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 64 64', 'aria-hidden': true, style: { display: 'block' } },
        h('rect', { x: 4, y: 4, width: 56, height: 56, rx: 12, fill: active ? 'rgba(56,189,248,0.18)' : 'none', stroke: 'currentColor', strokeWidth: 4 }),
        h('line', { x1: 12, y1: 15, x2: 52, y2: 15, stroke: 'currentColor', strokeWidth: 3, strokeDasharray: '5 4', strokeLinecap: 'round' }),
        h('rect', { x: 15, y: 36, width: 8, height: 14, rx: 2, fill: 'currentColor' }),
        h('rect', { x: 28, y: 27, width: 8, height: 23, rx: 2, fill: 'currentColor' }),
        h('rect', { x: 41, y: 19, width: 8, height: 31, rx: 2, fill: 'currentColor', opacity: 0.65 }),
      )
    }

    function ProgressBar(props) {
      const { label, used, limit } = props
      const ratio = limit > 0 ? used / limit : 0
      const full = ratio >= 1
      const warn = ratio >= 0.8
      const cls = full ? 'us-bar err' : warn ? 'us-bar warn' : 'us-bar'
      const percent = Math.floor(ratio * 100)
      const text = t(full ? 'progressFull' : 'progress', { percent: fmtExact(percent), remaining: fmt(Math.max(0, limit - used)) })
      return h(
        'div',
        { className: 'us-bar-row' },
        h(
          'div',
          { className: 'us-bar-head' },
          h('span', { className: 'us-bar-label' }, label),
          h('span', { className: 'us-bar-text' + (full ? ' err' : ''), title: t('usedLimit', { used: fmtExact(used), limit: fmtExact(limit) }) }, text),
        ),
        h('div', { className: cls, role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.min(100, percent) }, h('i', { style: { width: `${Math.min(100, Math.round(ratio * 100))}%` } })),
      )
    }

    function Switch(props) {
      const { checked, disabled, onChange } = props
      return h(
        'button',
        {
          type: 'button',
          role: 'switch',
          'aria-checked': checked,
          'aria-label': props.label,
          className: 'us-switch' + (checked ? ' on' : ''),
          disabled,
          onClick: (e) => {
            if (e && e.stopPropagation) e.stopPropagation()
            if (onChange) onChange()
          },
        },
        h('span', { className: 'us-switch-knob' }),
      )
    }

    const unitDigits = [0, 3, 4, 5, 6, 7, 8]
    const defaultUnit = 4

    // Shift decimal digits as text so fractional tokens and unsafe integers are
    // rejected without floating point rounding.
    function toTokens({ value, digits }) {
      const raw = value.trim()
      if (!raw) return 0
      const parts = /^(\d*)(?:\.(\d*))?$/.exec(raw)
      if (!parts || !(parts[1] || parts[2])) return null
      const fraction = parts[2] || ''
      if (/[^0]/.test(fraction.slice(digits))) return null
      const tokens = Number(parts[1] + fraction.slice(0, digits).padEnd(digits, '0'))
      return Number.isSafeInteger(tokens) ? tokens : null
    }

    function amountDraft(tokens) {
      if (!tokens) return { value: '', digits: defaultUnit }
      const digits = [8, 4, 3, 0].find((size) => tokens % (10 ** size) === 0)
      return { value: String(tokens / (10 ** digits)), digits }
    }

    function LimitAmount({ label, amount, onChange, disabled }) {
      const converted = toTokens(amount)
      return h('div', { className: 'us-limit-amount' },
        h('input', { type: 'text', inputMode: 'decimal', className: 'us-select',
          'aria-label': label, 'aria-invalid': converted === null, placeholder: '0',
          value: amount.value, disabled, onChange: (event) => onChange({ ...amount, value: event.target.value }) }),
        h('select', { className: 'us-select', 'aria-label': t('limitUnitFor', { label }),
          value: amount.digits, disabled, onChange: (event) => onChange({ ...amount, digits: Number(event.target.value) }) },
          unitDigits.map((digits) => h('option', { key: digits, value: digits }, t('limitUnit' + digits)))),
        h('output', { className: 'us-muted' }, converted === null
          ? t('limitInvalid') : t('limitPreview', { value: fmtExact(converted) })))
    }

    function LimitModal(props) {
      const { row, draft, setDraft, busy, onSave, onCancel } = props
      if (!row) return null
      const invalid = Object.values(draft).some((amount) => toTokens(amount) === null)
      const field = (key) => {
        const label = t(key + 'Limit')
        return h('div', { className: 'us-edit-field' },
          h('span', null, label),
          h(LimitAmount, { label, amount: draft[key], disabled: busy,
            onChange: (amount) => setDraft((previous) => ({ ...previous, [key]: amount })) }))
      }
      return h(
        'div',
        { className: 'us-modal-backdrop', onClick: onCancel },
        h(
          'div',
          { className: 'us-modal', role: 'dialog', 'aria-modal': true, 'aria-label': t('edit'), onClick: (e) => e.stopPropagation() },
          h('div', { className: 'us-modal-title' }, t('editTitle', { model: row.model })),
          h(
            'div',
            { className: 'us-modal-grid' },
            field('daily'),
            field('monthly'),
            field('total'),
          ),
          h(
            'div',
            { className: 'us-modal-foot' },
            h('span', { className: 'us-muted' }, t('limitHint')),
            h('span', { className: 'us-spacer' }),
            h('button', { className: 'us-btn', disabled: busy, onClick: onCancel }, t('cancel')),
            h('button', { className: 'us-btn primary', disabled: busy || invalid, onClick: onSave }, t('save')),
          ),
        ),
      )
    }

    function BatchControls({ g, rows, selected, setSelected, busy, onApply }) {
      const [period, setPeriod] = useState('total')
      const [amount, setAmount] = useState(() => amountDraft(0))
      const [pending, setPending] = useState(null)
      const [message, setMessage] = useState(null)
      const targets = rows.filter((r) => selected.has(r.model))
      const limit = toTokens(amount)
      const valid = limit > 0
      const blocked = Boolean(busy)
      const button = (key, run, disabled = blocked, className = 'us-btn') =>
        h('button', { type: 'button', className, onClick: run, disabled }, t(key))
      const choose = (match) => setSelected((previous) => {
        const next = new Set(previous)
        for (const row of rows) {
          if (match(row, previous)) next.add(row.model)
          else next.delete(row.model)
        }
        return next
      })
      const stage = (action) => {
        setMessage(null)
        setPending({ provider: g.provider, models: targets.map((r) => r.model), action, period, limit })
      }
      const confirm = async () => {
        try {
          const result = await onApply(pending)
          setMessage({ key: 'batchSuccess', count: result.count })
        } catch {
          setMessage({ key: 'batchError', count: 0 })
        } finally {
          setPending(null)
        }
      }
      return h('div', { className: 'us-batch' },
        h('strong', null, t('batchCount', { count: fmtExact(targets.length), total: fmtExact(rows.length) })),
        h('div', { className: 'us-batch-row' },
          button('batchAll', () => choose(() => true)),
          button('batchInvert', () => choose((r, current) => !current.has(r.model))),
          button('batchUsed', () => choose((r) => r.total.calls > 0 || tokens(r.total) > 0)),
          button('batchUnlimited', () => choose((r) => !Object.values(r.limits).some(Boolean)))),
        h('div', { className: 'us-batch-row' },
          h('select', { className: 'us-select', 'aria-label': t('batchPeriod'), value: period, disabled: blocked, onChange: (e) => setPeriod(e.target.value) },
            ['daily', 'monthly', 'total'].map((id) => h('option', { value: id, key: id }, t(id + 'Limit')))),
          h(LimitAmount, { label: t('batchValue'), amount, onChange: setAmount, disabled: blocked }),
          button('batchApply', () => stage('limit'), blocked || !targets.length || !valid, 'us-btn primary'),
          button('batchClear', () => stage('clear'), blocked || !targets.length),
          button('batchEnable', () => stage('enable'), blocked || !targets.length || g.disabledProvider),
          button('batchDisable', () => stage('disable'), blocked || !targets.length)),
        g.disabledProvider ? h('div', { className: 'us-muted' }, t('batchProviderOff')) : null,
        message ? h('div', { role: 'status', className: 'us-batch-status' },
          t(message.key, { count: fmtExact(message.count) })) : null,
        pending ? h('div', { className: 'us-modal-backdrop' },
          h('div', { className: 'us-modal', role: 'alertdialog', 'aria-modal': true,
            'aria-labelledby': 'us-batch-title', 'aria-describedby': 'us-batch-desc',
            onKeyDown: (e) => { if (e.key === 'Escape' && !blocked) setPending(null) } },
            h('div', { className: 'us-modal-title', id: 'us-batch-title' }, t('batchConfirm')),
            h('div', { id: 'us-batch-desc' }, t('batchConfirm_' + pending.action, {
              count: fmtExact(pending.models.length), provider: g.name,
              period: t(pending.period + 'Limit'), limit: fmtExact(pending.limit),
            })),
            h('div', { className: 'us-modal-foot' },
              h('button', { type: 'button', className: 'us-btn', autoFocus: true, disabled: blocked, onClick: () => setPending(null) }, t('cancel')),
              button('batchConfirm', confirm, blocked, 'us-btn primary')))) : null)
    }

    function ModelRow(props) {
      const { row, busy, onEdit, onClear, onToggleModel } = props
      const effDisabled = row.disabled || row.providerDisabled
      const hasLimit = row.limits.daily > 0 || row.limits.monthly > 0 || row.limits.total > 0
      let tag = null
      if (effDisabled) {
        tag = h('span', { className: 'us-tag err' }, row.providerDisabled ? t('providerOff') : t('off'))
      } else if (row.blocked) {
        tag = h('span', { className: 'us-tag err' }, t('reached'))
      } else if (row.warn) {
        tag = h('span', { className: 'us-tag warn' }, t('warning', { period: t(row.warn.period + 'Limit'), percent: fmtExact(Math.floor(row.warn.ratio * 100)) }))
      } else if (hasLimit) {
        tag = h('span', { className: 'us-tag ok' }, t('normal'))
      }
      const usedToday = tokens(row.today)
      const usedMonth = tokens(row.month)
      const usedTotal = tokens(row.total)
      const blockedTotal = (row.total.blocked || 0) + (row.total.disabledBlocked || 0)
      const bars = []
      if (row.limits.daily > 0) bars.push(h(ProgressBar, { key: 'daily', label: t('dailyLimit'), used: usedToday, limit: row.limits.daily }))
      if (row.limits.monthly > 0) bars.push(h(ProgressBar, { key: 'monthly', label: t('monthlyLimit'), used: usedMonth, limit: row.limits.monthly }))
      if (row.limits.total > 0) bars.push(h(ProgressBar, { key: 'total', label: t('totalLimit'), used: usedTotal, limit: row.limits.total }))
      return h(
        'div',
        { className: 'us-model-row' + (effDisabled ? ' off' : '') },
        h(
          'div',
          { className: 'us-m-head' },
          props.onSelect ? h('input', { type: 'checkbox', checked: props.selected, disabled: Boolean(busy),
            'aria-label': t('batchSelectModel', { name: row.model }), onChange: props.onSelect }) : null,
          h('span', { className: 'us-model-name', title: row.model }, row.model),
          h('span', { className: 'us-spacer' }),
          tag,
        ),
        h(
          'div',
          { className: 'us-m-big' },
          t('todayUsed'),
          h('span', { className: 'us-big-num' }, fmt(usedToday)),
          t('monthInline'),
          fmt(usedMonth),
          t('totalInline'),
          fmt(usedTotal),
        ),
        h('div', { className: 'us-m-exact' }, t('exactUsage', { today: fmtExact(usedToday), month: fmtExact(usedMonth), total: fmtExact(usedTotal) })),
        h(
          'div',
          { className: 'us-m-stats' },
          h('span', null, h('span', { className: 'lbl' }, t('input')), fmtExact(row.total.input)),
          h('span', null, h('span', { className: 'lbl' }, t('output')), fmtExact(row.total.output)),
          h('span', null, h('span', { className: 'lbl' }, t('callsInline')), fmtExact(row.total.calls)),
          h('span', null, h('span', { className: 'lbl' }, t('blocksInline')), fmtExact(blockedTotal)),
        ),
        h('div', { className: 'us-m-last' }, t('lastCall', { time: fmtDate(row.lastAt) })),
        row.total.noUsage > 0
          ? h('div', { className: 'us-no-usage' }, t('missingUsage', { count: fmtExact(row.total.noUsage) }))
          : null,
        bars.length > 0 ? h('div', { className: 'us-bars' }, bars) : null,
        !hasLimit ? h('span', { className: 'us-no-limit' }, t('unlimited')) : null,
        h(
          'div',
          { className: 'us-m-foot' },
          h('button', { className: 'us-btn', disabled: Boolean(busy), onClick: () => onEdit(row) }, t('edit')),
          h('button', { className: 'us-btn danger', disabled: Boolean(busy), onClick: () => onClear(row) }, t('reset')),
          h('span', { className: 'us-spacer' }),
          h('span', { className: 'us-muted' }, effDisabled ? t('off') : t('on')),
          h(Switch, {
            label: t('modelSwitch', { name: row.model }),
            checked: !effDisabled,
            disabled: Boolean(busy) || row.providerDisabled,
            onChange: () => onToggleModel(row),
          }),
        ),
      )
    }

    function ProviderCard(props) {
      const { g, rows, collapsed, onToggleCollapse, onToggleProvider, busy, onEdit, onClear, onToggleModel } = props
      const [extraCount, setExtraCount] = useState(0)
      const preferred = (r) => r.tracked || r.selected || r.disabled || Object.values(r.limits).some(Boolean)
      const longList = rows.length > 6 && !props.searching
      const extras = longList ? rows.filter((r) => !preferred(r)) : []
      const revealed = new Set(extras.slice(0, extraCount))
      const visible = longList ? rows.filter((r) => preferred(r) || revealed.has(r)) : rows
      const batch = props.batch
      const isCollapsed = collapsed && !batch
      const authBadge = g.auth === 'account' ? t('account')
        : g.credentialName ? t('credential', { name: g.credentialName }) : g.auth === 'api-key' ? t('apiKey') : t('custom')
      const metric = (label, value, exact) => h('span', null, label, ' ', h('b', null, fmt(value)),
        exact && fmt(value) !== fmtExact(value) ? h('small', { className: 'us-exact' }, fmtExact(value)) : null)
      return h(
        'div',
        { className: 'us-provider-card' + (g.disabledProvider ? ' off' : '') },
        h(
          'div',
          { className: 'us-p-head' },
          h('button', { type: 'button', className: 'us-disclosure', onClick: onToggleCollapse, 'aria-expanded': !isCollapsed },
            h('span', { className: 'us-chevron' }, isCollapsed ? '▸' : '▾'),
            h('span', { className: 'us-p-name' }, g.name),
            h('span', { className: 'us-id' }, g.provider),
            h('span', { className: 'us-badge' + (g.credentialName ? ' key' : '') }, authBadge)),
          h('button', { type: 'button', className: 'us-btn', 'aria-pressed': batch, disabled: Boolean(busy),
            onClick: props.onToggleBatch }, t(batch ? 'batchExit' : 'batchOpen')),
          h(
            'span',
            { className: 'us-p-switch' },
            g.disabledProvider ? t('providerOff') : t('providerOn'),
            h(Switch, {
              checked: !g.disabledProvider,
              label: t('providerSwitch', { name: g.name }),
              disabled: Boolean(busy),
              onChange: onToggleProvider,
            }),
          ),
        ),
        h(
          'div',
          { className: 'us-p-agg' },
          metric(t('today'), g.today, true), metric(t('month'), g.month, true), metric(t('total'), g.total, true),
          metric(t('models'), g.models), metric(t('calls'), g.calls), metric(t('blocks'), g.blocked),
        ),
        batch ? h(BatchControls, { g, rows, selected: props.selected, setSelected: props.setSelected,
          busy, onApply: props.onBatchApply }) : null,
        !isCollapsed
          ? h(
              'div',
              { className: 'us-p-models' },
              rows.length === 0
                ? h('div', { className: 'us-empty-sm' }, t('emptyProvider'))
                : visible.map((r) =>
                    h(ModelRow, {
                      key: r.key,
                      row: r,
                      selected: props.selected.has(r.model),
                      onSelect: batch ? () => props.setSelected((current) => {
                        const next = new Set(current)
                        if (next.has(r.model)) next.delete(r.model)
                        else next.add(r.model)
                        return next
                      }) : null,
                      busy,
                      onEdit,
                      onClear,
                      onToggleModel,
                    }),
                  ),
            )
          : null,
        !isCollapsed && extras.length > extraCount
          ? h('div', { className: 'us-more' }, h('button', { className: 'us-btn', onClick: () => setExtraCount(extraCount + 12) },
              t('more', { shown: fmtExact(visible.length), total: fmtExact(rows.length) }))) : null,
      )
    }

    function SummaryCard(props) {
      const { label, value, exact } = props
      return h(
        'div',
        { className: 'us-sum-card' },
        h('div', { className: 'us-sum-label' }, label),
        h('div', { className: 'us-sum-value' }, value),
        exact !== undefined ? h('div', { className: 'us-sum-exact' }, t('exact', { value: exact })) : null,
      )
    }

    function createApp() {
      return function App() {
        const lang = React.useSyncExternalStore(subscribe, language)
        const sequence = React.useRef(0)
        const [data, setData] = useState(null)
        const [error, setError] = useState('')
        const [search, setSearch] = useState('')
        const [sortMode, setSortMode] = useState('default')
        const [showAll, setShowAll] = useState(false)
        const [batchProvider, setBatchProvider] = useState(null)
        const [selections, setSelections] = useState(() => new Map())
        const [expanded, setExpanded] = useState({})
        const [editingKey, setEditingKey] = useState(null)
        const [draft, setDraft] = useState({})
        const [busy, setBusy] = useState('')

        const load = useCallback((force = false) => {
          const request = ++sequence.current
          return fetch('/usage-stats/overview', { credentials: 'same-origin', headers: { 'X-Sentinel-Language': lang, 'X-Sentinel-Refresh': force === true ? '1' : '0' } })
            .then((r) => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`)
              return r.json()
            })
            .then((d) => {
              if (request !== sequence.current) return
              setData(d)
              setError('')
            })
            .catch(() => { if (request === sequence.current) setError('requestFailed') })
        }, [lang])

        useEffect(() => {
          load()
          let disposed = false
          let timer
          const poll = async () => {
            await load()
            if (!disposed) timer = setTimeout(poll, 5000)
          }
          timer = setTimeout(poll, 5000)
          return () => { disposed = true; clearTimeout(timer); sequence.current++ }
        }, [load])

        const post = useCallback(async (path, body) => {
          const r = await fetch(path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(body || {}),
          })
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        }, [])

        const view = useMemo(() => {
          if (!data) return { groups: [], summary: { today: 0, month: 0, total: 0, calls: 0, models: 0, disabledModels: 0 } }
          const q = search.trim().toLowerCase()
          const groups = (data.groups || []).map((g) => {
            let members = (data.rows || []).filter((r) => r.provider === g.provider)
            if (q) {
              members = members.filter(
                (r) => r.model.toLowerCase().includes(q) || r.provider.toLowerCase().includes(q) || g.name.toLowerCase().includes(q),
              )
            }
            if (sortMode === 'today') members = [...members].sort((a, b) => tokens(b.today) - tokens(a.today))
            else if (sortMode === 'month') members = [...members].sort((a, b) => tokens(b.month) - tokens(a.month))
            else if (sortMode === 'total') members = [...members].sort((a, b) => tokens(b.total) - tokens(a.total))
            else members = [...members].sort((a, b) => Number(b.tracked) - Number(a.tracked) || a.key.localeCompare(b.key))
            return { ...g, members }
          })
          const visibleGroups = q
            ? groups.filter((g) => g.members.length > 0)
            : showAll
              ? groups
              : groups.filter((g) => g.active || g.hasUsage || g.declared || g.disabledProvider || g.disabledModels > 0 || g.members.some((r) => r.limits.daily || r.limits.monthly || r.limits.total))
          const all = data.rows || []
          const summary = {
            today: all.reduce((a, r) => a + tokens(r.today), 0),
            month: all.reduce((a, r) => a + tokens(r.month), 0),
            total: all.reduce((a, r) => a + tokens(r.total), 0),
            calls: all.reduce((a, r) => a + (r.total ? r.total.calls || 0 : 0), 0),
            models: all.filter((r) => r.tracked ?? true).length,
            disabledModels: all.filter((r) => r.disabled || r.providerDisabled).length,
          }
          return { groups: visibleGroups, summary }
        }, [data, search, sortMode, showAll])

        const applyBatch = async (body) => {
          setBusy('batch')
          try {
            const result = await post('/usage-stats/batch', body)
            await load()
            return result
          } finally {
            setBusy('')
          }
        }

        const openEditor = (row) => {
          setEditingKey(row.key)
          setDraft({
            daily: amountDraft(row.limits.daily),
            monthly: amountDraft(row.limits.monthly),
            total: amountDraft(row.limits.total),
          })
        }

        const saveLimits = async (row) => {
          const limits = Object.fromEntries(Object.entries(draft).map(([key, amount]) => [key, toTokens(amount)]))
          if (Object.values(limits).includes(null)) return
          setBusy(row.key)
          try {
            await post('/usage-stats/limits', {
              provider: row.provider,
              model: row.model,
              ...limits,
            })
            setEditingKey(null)
            await load()
          } catch (e) {
            setError('requestFailed')
          } finally {
            setBusy('')
          }
        }

        const toggleModel = async (row) => {
          setBusy(row.key)
          try {
            await post('/usage-stats/disable', {
              provider: row.provider,
              model: row.model,
              enabled: row.disabled === true,
            })
            await load()
          } catch (e) {
            setError('requestFailed')
          } finally {
            setBusy('')
          }
        }

        const toggleProvider = async (g) => {
          setBusy(`p:${g.provider}`)
          try {
            await post('/usage-stats/disable', { provider: g.provider, enabled: g.disabledProvider === true })
            await load()
          } catch (e) {
            setError('requestFailed')
          } finally {
            setBusy('')
          }
        }

        const clearStats = async (row) => {
          const ok = window.confirm(
            t('confirmClear', { provider: row.provider, model: row.model }),
          )
          if (!ok) return
          setBusy(row.key)
          try {
            await post('/usage-stats/clear', { provider: row.provider, model: row.model })
            await load()
          } catch (e) {
            setError('requestFailed')
          } finally {
            setBusy('')
          }
        }

        const exportCsv = useCallback(() => {
          fetch('/usage-stats/export.csv', { credentials: 'same-origin', headers: { 'X-Sentinel-Language': language() } })
            .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob() })
            .then((blob) => {
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'token-sentinel.csv'
              document.body.appendChild(a)
              a.click()
              a.remove()
              setTimeout(() => URL.revokeObjectURL(url), 2000)
            })
            .catch((e) => setError('requestFailed'))
        }, [])

        const editingRow = editingKey
          ? (data ? (data.rows || []).find((r) => r.key === editingKey) : undefined) || null
          : null

        const s = view.summary
        return h(
          'div',
          { className: 'us-root' },
          h('style', { 'data-plugin': 'dsh-usage-stats' }, CSS),
          h(
            'div',
            { className: 'us-pad' },
            h(
              'div',
              { className: 'us-head' },
              h('div', { className: 'us-title' }, panelTitle()),
              h('span', { className: 'us-spacer' }),
              h('button', { className: 'us-btn', onClick: () => load(true) }, t('refresh')),
              h('button', { className: 'us-btn primary', onClick: exportCsv }, t('export')),
            ),
            error ? h('div', { className: 'us-error' }, t(error)) : null,
            h(
              'div',
              { className: 'us-sum-grid' },
              h(SummaryCard, { label: t('sumToday'), value: fmt(s.today), exact: fmtExact(s.today) }),
              h(SummaryCard, { label: t('sumMonth'), value: fmt(s.month), exact: fmtExact(s.month) }),
              h(SummaryCard, { label: t('sumTotal'), value: fmt(s.total), exact: fmtExact(s.total) }),
              h(SummaryCard, { label: t('sumCalls'), value: fmtExact(s.calls) }),
              h(SummaryCard, { label: t('tracked'), value: fmtExact(s.models) }),
              h(SummaryCard, { label: t('disabledCount'), value: fmtExact(s.disabledModels) }),
            ),
            h(
              'div',
              { className: 'us-toolbar' },
              h('input', {
                className: 'us-search',
                'aria-label': t('search'), placeholder: t('searchHint'),
                value: search,
                onChange: (e) => setSearch(e.target.value),
              }),
              h(
                'select',
                { className: 'us-select', 'aria-label': t('sort'), value: sortMode, onChange: (e) => setSortMode(e.target.value) },
                h('option', { value: 'default' }, t('defaultSort')),
                h('option', { value: 'today' }, t('sortToday')),
                h('option', { value: 'month' }, t('sortMonth')),
                h('option', { value: 'total' }, t('sortTotal')),
              ),
              h(
                'label',
                { className: 'us-muted', style: { display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' } },
                h('input', { type: 'checkbox', checked: showAll, onChange: (e) => setShowAll(e.target.checked) }),
                t('showAll'),
              ),
            ),
            !data
              ? h('div', { className: 'us-empty' }, t('loading'))
              : view.groups.length === 0
                ? h('div', { className: 'us-empty' }, t('noMatches'))
                : h(
                    'div',
                    { className: 'us-groups' },
                    view.groups.map((g) =>
                      h(ProviderCard, {
                        key: g.provider,
                        g,
                        rows: g.members,
                        searching: Boolean(search.trim()),
                        batch: batchProvider === g.provider,
                        selected: selections.get(g.provider) || new Set(),
                        setSelected: (update) => setSelections((current) => {
                          const next = new Map(current)
                          next.set(g.provider, update(current.get(g.provider) || new Set()))
                          return next
                        }),
                        onToggleBatch: () => setBatchProvider(batchProvider === g.provider ? null : g.provider),
                        onBatchApply: applyBatch,
                        collapsed: !(expanded[g.provider] ?? Boolean(search.trim())),
                        busy,
                        onToggleCollapse: () =>
                          setExpanded((prev) => ({ ...prev, [g.provider]: !(prev[g.provider] ?? Boolean(search.trim())) })),
                        onToggleProvider: () => toggleProvider(g),
                        onEdit: openEditor,
                        onClear: clearStats,
                        onToggleModel: toggleModel,
                      }),
                    ),
                  ),
            h(
              'div',
              { className: 'us-footer' },
              h('span', null, t('coverage')),
              h('span', null, t('privacy')),
            ),
          ),
          editingRow
            ? h(LimitModal, {
                row: editingRow,
                draft,
                setDraft,
                busy: busy === editingRow.key,
                onSave: () => saveLimits(editingRow),
                onCancel: () => setEditingKey(null),
              })
            : null,
        )
      }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        locale = ctx.get('locale')
        const slots = ctx.get('slots')
        if (!slots) return
        const App = createApp()
        slots.inject('main', () => slots.register({ name: 'main', key: 'usage-stats' }, App))
        slots.inject('sidebar.panellist', () =>
          slots.register({ name: 'sidebar.panellist', id: 'usage-stats', order: 25, label: panelTitle }, PanelIcon),
        )
      },
    }
  },
})
