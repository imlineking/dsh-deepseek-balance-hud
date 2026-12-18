window.__ModuleLoader__.load({
  id: 'dsh-deepseek-balance-hud',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    const ROUTE = '/api/dsh-balance-hud'
    const USAGE_URL = 'https://platform.deepseek.com/usage'
    const TOP_UP_URL = 'https://platform.deepseek.com/top_up'

    const SETTINGS_KEY = 'dsh-balance-hud.settings.v1'
    const POSITION_KEY = 'dsh-balance-hud.position.v1'
    const LEDGER_KEY = 'dsh-balance-hud.ledger.v1'

    const DEFAULT_SETTINGS = { intervalMs: 60000, threshold: 1, currency: 'auto', language: 'auto' }
    const INTERVALS = [30000, 60000, 300000, 900000]
    const THRESHOLDS = [0, 0.5, 1, 2, 5]

    const TEXT = {
      ru: {
        title: 'Баланс DeepSeek',
        pillLabel: 'Баланс',
        refresh: 'Обновить',
        collapse: 'Свернуть в плашку',
        settings: 'Настройки',
        toppedUp: 'Пополнения',
        granted: 'Бонусы',
        spentSince: 'Расход с',
        updated: 'Обновлено',
        loading: 'Загрузка…',
        loadingWord: 'загрузка…',
        noKeyWord: 'нет ключа',
        errorWord: 'ошибка',
        low: 'Низкий баланс',
        insufficient: 'Недостаточно средств для запросов',
        stale: 'Данные от',
        noKey: 'Ключ DeepSeek не найден. Настройки DSH → Models → DeepSeek API key.',
        badKey: 'DeepSeek не принял ключ. Проверьте ключ в Настройках → Models.',
        network: 'Нет связи с api.deepseek.com. Повторим автоматически.',
        http: 'DeepSeek ответил ошибкой',
        session: 'Сессия DSH истекла — обновите страницу.',
        empty: 'В ответе DeepSeek нет данных о кошельке.',
        unknown: 'Не удалось прочитать баланс.',
        openUsage: 'Статистика',
        topUp: 'Пополнить',
        interval: 'Обновление',
        threshold: 'Порог',
        currency: 'Валюта',
        language: 'Язык',
        auto: 'Авто',
        off: 'Выкл',
        resetPosition: 'Сбросить позицию',
        note: 'Баланс берётся с api.deepseek.com по ключу DeepSeek из DSH. «Расход с …» — оценка по изменению баланса, пока виджет работает.',
        expand: 'Показать баланс DeepSeek',
        every: { 30000: '30 секунд', 60000: '1 минута', 300000: '5 минут', 900000: '15 минут' },
      },
      en: {
        title: 'DeepSeek balance',
        pillLabel: 'Balance',
        refresh: 'Refresh',
        collapse: 'Collapse to pill',
        settings: 'Settings',
        toppedUp: 'Topped up',
        granted: 'Bonus',
        spentSince: 'Spent since',
        updated: 'Updated',
        loading: 'Loading…',
        loadingWord: 'loading…',
        noKeyWord: 'no key',
        errorWord: 'error',
        low: 'Low balance',
        insufficient: 'Not enough funds for requests',
        stale: 'Data from',
        noKey: 'No DeepSeek key found. DSH Settings → Models → DeepSeek API key.',
        badKey: 'DeepSeek rejected the key. Check it in Settings → Models.',
        network: 'Cannot reach api.deepseek.com. Retrying automatically.',
        http: 'DeepSeek returned an error',
        session: 'The DSH session expired — reload the page.',
        empty: 'DeepSeek returned no wallet data.',
        unknown: 'Could not read the balance.',
        openUsage: 'Usage',
        topUp: 'Top up',
        interval: 'Refresh',
        threshold: 'Warn below',
        currency: 'Currency',
        language: 'Language',
        auto: 'Auto',
        off: 'Off',
        resetPosition: 'Reset position',
        note: 'The balance comes from api.deepseek.com using the DeepSeek key stored in DSH. “Spent since …” estimates spend from balance changes while the widget runs.',
        expand: 'Show DeepSeek balance',
        every: { 30000: '30 seconds', 60000: '1 minute', 300000: '5 minutes', 900000: '15 minutes' },
      },
      zh: {
        title: 'DeepSeek 余额',
        pillLabel: '余额',
        refresh: '刷新',
        collapse: '收起为胶囊',
        settings: '设置',
        toppedUp: '充值余额',
        granted: '赠送余额',
        spentSince: '已用自',
        updated: '更新于',
        loading: '加载中…',
        loadingWord: '加载中…',
        noKeyWord: '无密钥',
        errorWord: '错误',
        low: '余额过低',
        insufficient: '余额不足，无法发起请求',
        stale: '数据时间',
        noKey: '未找到 DeepSeek 密钥。请在 DSH 设置 → Models → DeepSeek API key 中添加。',
        badKey: 'DeepSeek 拒绝了该密钥。请在 设置 → Models 中检查。',
        network: '无法连接 api.deepseek.com，将自动重试。',
        http: 'DeepSeek 返回错误',
        session: 'DSH 会话已失效——请刷新页面。',
        empty: 'DeepSeek 未返回钱包数据。',
        unknown: '无法读取余额。',
        openUsage: '用量',
        topUp: '充值',
        interval: '刷新间隔',
        threshold: '预警阈值',
        currency: '货币',
        language: '语言',
        auto: '自动',
        off: '关闭',
        resetPosition: '重置位置',
        note: '余额来自 api.deepseek.com，使用 DSH 中保存的 DeepSeek 密钥。“已用自 …”是根据组件运行期间余额变化估算的。',
        expand: '显示 DeepSeek 余额',
        every: { 30000: '30 秒', 60000: '1 分钟', 300000: '5 分钟', 900000: '15 分钟' },
      },
    }

    function readStore(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key)
        if (raw === null) return fallback
        const value = JSON.parse(raw)
        return value === null || value === undefined ? fallback : value
      } catch {
        return fallback
      }
    }

    function writeStore(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
      } catch {
        /* storage may be unavailable; the widget still works for this page */
      }
    }

    function normalizeSettings(raw) {
      const value = raw !== null && typeof raw === 'object' ? raw : {}
      const intervalMs = INTERVALS.includes(value.intervalMs) ? value.intervalMs : DEFAULT_SETTINGS.intervalMs
      const threshold = typeof value.threshold === 'number' && value.threshold >= 0 ? value.threshold : DEFAULT_SETTINGS.threshold
      const currency = value.currency === 'USD' || value.currency === 'CNY' ? value.currency : 'auto'
      const language = value.language === 'ru' || value.language === 'en' || value.language === 'zh' ? value.language : 'auto'
      return { intervalMs, threshold, currency, language }
    }

    /** Keep the box fully inside the window; the card is much larger than the pill. */
    function clampBox(raw, open) {
      if (raw === null || typeof raw !== 'object') return null
      const x = Number(raw.x)
      const y = Number(raw.y)
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null
      const width = open ? 320 : 170
      const height = open ? 380 : 44
      return {
        x: Math.min(Math.max(4, x), Math.max(4, window.innerWidth - width)),
        y: Math.min(Math.max(4, y), Math.max(4, window.innerHeight - height)),
      }
    }

    function dayKey(date) {
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${date.getFullYear()}-${month}-${day}`
    }

    function pickLanguage(settings, activeLocale) {
      if (settings.language === 'ru' || settings.language === 'en' || settings.language === 'zh') return settings.language
      const candidates = [activeLocale]
      try {
        if (typeof navigator !== 'undefined') {
          if (typeof navigator.language === 'string') candidates.push(navigator.language)
          if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages)
        }
      } catch {
        /* navigator can be unavailable in unusual embeddings */
      }
      for (const candidate of candidates) {
        if (typeof candidate !== 'string') continue
        const lower = candidate.toLowerCase()
        if (lower.startsWith('ru')) return 'ru'
        if (lower.startsWith('zh')) return 'zh'
      }
      return 'en'
    }

    function pickWallet(payload, preference) {
      const wallets = payload !== null && typeof payload === 'object' && Array.isArray(payload.wallets) ? payload.wallets : []
      if (wallets.length === 0) return null
      if (preference !== 'auto') {
        const exact = wallets.find((wallet) => wallet.currency === preference)
        if (exact !== undefined) return exact
      }
      const usd = wallets.find((wallet) => wallet.currency === 'USD')
      return usd ?? wallets[0]
    }

    function advanceLedger(previous, currency, amount, now) {
      const day = dayKey(new Date(now))
      const valid =
        previous !== null &&
        typeof previous === 'object' &&
        previous.day === day &&
        previous.currency === currency &&
        typeof previous.last === 'number' &&
        typeof previous.spent === 'number'
      const base = valid ? previous : { day, currency, since: now, opening: amount, last: amount, spent: 0, topUp: 0 }
      const delta = amount - base.last
      const spent = Math.max(0, base.spent + (delta < -0.0005 ? -delta : 0))
      const topUp = Math.max(0, base.topUp + (delta > 0.0005 ? delta : 0))
      return {
        day,
        currency,
        since: base.since,
        opening: base.opening,
        last: amount,
        spent: Math.round(spent * 10000) / 10000,
        topUp: Math.round(topUp * 10000) / 10000,
        at: now,
      }
    }

    function formatAmount(value, currency, locale) {
      const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0
      try {
        return new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : locale === 'zh' ? 'zh-CN' : 'en-US', {
          style: 'currency',
          currency,
          currencyDisplay: 'narrowSymbol',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount)
      } catch {
        return `${currency === 'CNY' ? '¥' : '$'}${amount.toFixed(2)}`
      }
    }

    function formatTime(timestamp, locale) {
      try {
        return new Date(timestamp).toLocaleTimeString(locale === 'ru' ? 'ru-RU' : locale === 'zh' ? 'zh-CN' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      } catch {
        return ''
      }
    }

    function errorLine(error, t) {
      if (error === null || typeof error !== 'object') return t.unknown
      if (error.code === 'no-key') return t.noKey
      if (error.code === 'bad-key') return t.badKey
      if (error.code === 'network') return t.network
      if (error.code === 'session') return t.session
      if (error.code === 'http') return typeof error.status === 'number' ? `${t.http} ${error.status}` : t.http
      if (error.code === 'empty') return t.empty
      return t.unknown
    }

    const CSS = `
.dshbal-root{position:fixed;z-index:40;pointer-events:auto;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.35;-webkit-user-select:none;user-select:none}
.dshbal-pill{display:flex;align-items:center;gap:8px;padding:7px 12px 7px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-overlay);box-shadow:0 6px 20px rgba(0,0,0,.22);cursor:grab;touch-action:none;font:inherit;color:inherit}
.dshbal-pill:active{cursor:grabbing}
.dshbal-pill:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshbal-dot{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-state-success-primary);flex:none}
.dshbal-dot[data-tone=warn]{background:var(--dsw-alias-state-warn-primary)}
.dshbal-dot[data-tone=error]{background:var(--dsw-alias-state-error-primary)}
.dshbal-dot[data-tone=idle]{background:var(--dsw-alias-state-idle-primary)}
.dshbal-pill-label{color:var(--dsw-alias-label-secondary);font-size:11px}
.dshbal-amount{font-variant-numeric:tabular-nums;font-weight:650;letter-spacing:-.01em}
.dshbal-code{color:var(--dsw-alias-label-secondary);font-size:11px}
.dshbal-card{width:296px;padding:14px;border-radius:14px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-overlay);box-shadow:0 16px 40px rgba(0,0,0,.3);outline:none}
.dshbal-head{display:flex;align-items:center;gap:6px;cursor:grab;touch-action:none}
.dshbal-head:active{cursor:grabbing}
.dshbal-head-title{flex:1;font-size:12px;font-weight:600;letter-spacing:.01em;color:var(--dsw-alias-label-secondary)}
.dshbal-icon{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dshbal-icon:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dshbal-icon:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshbal-icon svg{width:16px;height:16px;display:block}
.dshbal-icon[aria-busy=true] svg{animation:dshbal-spin .9s linear infinite}
.dshbal-big{display:flex;align-items:baseline;gap:6px;margin:8px 0 2px}
.dshbal-big-value{font-size:26px;font-weight:650;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.dshbal-big-code{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dshbal-rows{display:flex;flex-direction:column;gap:2px;margin-top:8px}
.dshbal-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:12px;padding:2px 0}
.dshbal-row-label{color:var(--dsw-alias-label-secondary)}
.dshbal-row-value{font-variant-numeric:tabular-nums;font-weight:550}
.dshbal-flags{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.dshbal-flag{display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:1px 7px;border-radius:999px;border:1px solid var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.dshbal-flag[data-tone=error]{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.dshbal-flag[data-tone=muted]{border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.dshbal-error{margin-top:8px;font-size:11px;line-height:1.4;color:var(--dsw-alias-state-error-primary)}
.dshbal-muted{margin-top:8px;font-size:11px;line-height:1.4;color:var(--dsw-alias-label-secondary)}
.dshbal-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;color:var(--dsw-alias-label-secondary)}
.dshbal-links{display:flex;align-items:center;gap:10px}
.dshbal-link{color:var(--dsw-alias-brand-primary);text-decoration:none;cursor:pointer}
.dshbal-link:hover{text-decoration:underline}
.dshbal-link:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;border-radius:4px}
.dshbal-settings{margin-top:10px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l1);display:grid;grid-template-columns:auto 1fr;align-items:center;gap:7px 10px;font-size:12px}
.dshbal-settings-label{color:var(--dsw-alias-label-secondary)}
.dshbal-select{width:100%;padding:4px 6px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px}
.dshbal-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshbal-settings-wide{grid-column:1 / -1;display:flex;align-items:center;justify-content:flex-end;gap:10px}
.dshbal-mini{font-size:11px;padding:3px 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;font-family:inherit}
.dshbal-mini:hover{background:var(--dsw-alias-bg-layer-2)}
.dshbal-mini:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
@keyframes dshbal-spin{to{transform:rotate(360deg)}}
`

    const ICON_REFRESH = h(
      'svg',
      { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      h('path', { d: 'M13 8a5 5 0 1 1-1.7-3.8' }),
      h('path', { d: 'M13 2.5V5h-2.5' }),
    )
    const ICON_SLIDERS = h(
      'svg',
      { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true },
      h('path', { d: 'M2 4.5h8M13.5 4.5h.5M2 11.5h2M7.5 11.5h6.5' }),
      h('circle', { cx: 11.5, cy: 4.5, r: 1.7 }),
      h('circle', { cx: 5.5, cy: 11.5, r: 1.7 }),
    )
    const ICON_MINIMIZE = h(
      'svg',
      { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true },
      h('path', { d: 'M4 8h8' }),
    )

    function BalanceHud(props) {
      const localeService = props.localeService
      const [activeLocale, setActiveLocale] = useState(() => {
        try {
          const snapshot = localeService !== undefined && localeService !== null ? localeService.getSnapshot() : null
          return snapshot !== null && typeof snapshot === 'object' ? snapshot.active : ''
        } catch {
          return ''
        }
      })
      const [settings, setSettings] = useState(() => normalizeSettings(readStore(SETTINGS_KEY, null)))
      const [position, setPosition] = useState(() => clampBox(readStore(POSITION_KEY, null), false))
      const [open, setOpen] = useState(false)
      const [showSettings, setShowSettings] = useState(false)
      const [payload, setPayload] = useState(null)
      const [error, setError] = useState(null)
      const [busy, setBusy] = useState(false)
      const [ledger, setLedger] = useState(() => readStore(LEDGER_KEY, null))

      const rootRef = useRef(null)
      const pillRef = useRef(null)
      const cardRef = useRef(null)
      const dragRef = useRef(null)
      const movedRef = useRef(false)
      const busyRef = useRef(false)
      const wasOpenRef = useRef(false)
      const [dragging, setDragging] = useState(false)

      const language = pickLanguage(settings, activeLocale)
      const t = TEXT[language] ?? TEXT.en

      useEffect(() => {
        if (localeService === undefined || localeService === null) return undefined
        const sync = () => {
          try {
            const snapshot = localeService.getSnapshot()
            if (snapshot !== null && typeof snapshot === 'object') setActiveLocale(snapshot.active ?? '')
          } catch {
            /* keep the previous locale */
          }
        }
        sync()
        try {
          return localeService.subscribe(sync)
        } catch {
          return undefined
        }
      }, [localeService])

      const refresh = useCallback(async (force) => {
        if (busyRef.current) return
        busyRef.current = true
        setBusy(true)
        try {
          const response = await fetch(`${ROUTE}${force ? '?force=1' : ''}`, {
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { accept: 'application/json' },
          })
          if (!response.ok) {
            setError(response.status === 401 || response.status === 403 ? { code: 'session' } : { code: 'http', status: response.status })
            return
          }
          const body = await response.json()
          if (body !== null && typeof body === 'object' && body.ok === true && Array.isArray(body.wallets) && body.wallets.length > 0) {
            setPayload(body)
            setError(null)
          } else if (body !== null && typeof body === 'object' && body.ok === true) {
            setPayload(body)
            setError({ code: 'empty' })
          } else {
            setError(body !== null && typeof body === 'object' ? body : { code: 'unknown' })
          }
        } catch {
          setError({ code: 'network' })
        } finally {
          busyRef.current = false
          setBusy(false)
        }
      }, [])

      useEffect(() => {
        let cancelled = false
        const tick = () => {
          if (cancelled) return
          void refresh(false)
        }
        tick()
        const timer = window.setInterval(tick, settings.intervalMs)
        const onVisible = () => {
          if (window.document.visibilityState === 'visible') tick()
        }
        window.addEventListener('focus', tick)
        window.document.addEventListener('visibilitychange', onVisible)
        return () => {
          cancelled = true
          window.clearInterval(timer)
          window.removeEventListener('focus', tick)
          window.document.removeEventListener('visibilitychange', onVisible)
        }
      }, [refresh, settings.intervalMs])

      useEffect(() => {
        if (payload === null || payload.ok !== true) return
        const wallet = pickWallet(payload, settings.currency)
        if (wallet === null) return
        const amount = wallet.total
        setLedger((previous) => {
          const next = advanceLedger(previous, wallet.currency, amount, Date.now())
          writeStore(LEDGER_KEY, next)
          return next
        })
      }, [payload, settings.currency])

      useEffect(() => {
        const onResize = () => setPosition((current) => clampBox(current, open))
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      }, [open])

      useEffect(() => {
        if (open) {
          const card = cardRef.current
          if (card !== null) card.focus()
        } else if (wasOpenRef.current) {
          const pill = pillRef.current
          if (pill !== null) pill.focus()
        }
        wasOpenRef.current = open
      }, [open])

      useEffect(() => {
        if (!open) return undefined
        const onOutside = (event) => {
          const node = rootRef.current
          if (node !== null && event.target instanceof Node && node.contains(event.target)) return
          setOpen(false)
        }
        window.document.addEventListener('pointerdown', onOutside, true)
        return () => window.document.removeEventListener('pointerdown', onOutside, true)
      }, [open])

      const wallet = payload !== null && payload.ok === true ? pickWallet(payload, settings.currency) : null
      const currency = wallet !== null ? wallet.currency : settings.currency === 'auto' ? 'USD' : settings.currency
      const threshold = settings.threshold
      const low = wallet !== null && threshold > 0 && wallet.total <= threshold
      const insufficient = payload !== null && payload.available === false
      const tone =
        wallet === null
          ? error === null
            ? 'idle'
            : 'error'
          : insufficient
            ? 'error'
            : error !== null
              ? 'warn'
              : low
                ? 'warn'
                : 'success'
      const amountLabel = wallet !== null ? formatAmount(wallet.total, wallet.currency, language) : error !== null ? '—' : '…'
      const stateWord = error === null ? t.loadingWord : error.code === 'no-key' ? t.noKeyWord : t.errorWord
      const todaySpent =
        ledger !== null && ledger.day === dayKey(new Date()) && typeof ledger.spent === 'number' ? ledger.spent : null

      const updateSettings = (patch) => {
        setSettings((current) => {
          const next = normalizeSettings({ ...current, ...patch })
          writeStore(SETTINGS_KEY, next)
          return next
        })
      }

      const beginDrag = (event) => {
        if (event.button !== undefined && event.button !== 0) return
        const node = rootRef.current
        if (node === null) return
        const rect = node.getBoundingClientRect()
        movedRef.current = false
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: rect.left,
          originY: rect.top,
          moved: false,
        }
        setDragging(true)
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          /* pointer capture is optional */
        }
      }

      const moveDrag = (event) => {
        const drag = dragRef.current
        if (drag === null || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) {
          drag.moved = true
          movedRef.current = true
        }
        if (!drag.moved) return
        setPosition(clampBox({ x: drag.originX + dx, y: drag.originY + dy }, open))
      }

      const endDrag = () => {
        const drag = dragRef.current
        if (drag === null) return
        dragRef.current = null
        setDragging(false)
        if (!drag.moved) return
        const node = rootRef.current
        if (node === null) return
        const rect = node.getBoundingClientRect()
        const next = clampBox({ x: rect.left, y: rect.top }, open)
        if (next !== null) {
          setPosition(next)
          writeStore(POSITION_KEY, next)
        }
      }

      const requestOpen = () => {
        // A drag can end with a click; the next press clears the flag in beginDrag.
        if (movedRef.current) {
          movedRef.current = false
          return
        }
        setOpen(true)
      }

      const requestCollapse = (event) => {
        if (movedRef.current) {
          movedRef.current = false
          return
        }
        if (event.target !== null && typeof event.target === 'object' && typeof event.target.closest === 'function') {
          if (event.target.closest('button, a, select, input') !== null) return
        }
        setOpen(false)
      }

      const onPillKeyDown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setOpen(true)
        }
      }

      const onRootKeyDown = (event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation()
          setOpen(false)
        }
      }

      const resetPosition = () => {
        setPosition(null)
        try {
          window.localStorage.removeItem(POSITION_KEY)
        } catch {
          /* ignore */
        }
      }

      const displayPosition = open ? clampBox(position, true) : clampBox(position, false)
      const positionStyle =
        displayPosition !== null
          ? { left: `${displayPosition.x}px`, top: `${displayPosition.y}px` }
          : { right: '16px', bottom: '16px' }

      const rows = []
      if (wallet !== null && wallet.granted > 0) {
        rows.push(
          h(
            'div',
            { className: 'dshbal-row', key: 'granted' },
            h('span', { className: 'dshbal-row-label' }, t.granted),
            h('span', { className: 'dshbal-row-value' }, formatAmount(wallet.granted, wallet.currency, language)),
          ),
        )
        rows.push(
          h(
            'div',
            { className: 'dshbal-row', key: 'topped-up' },
            h('span', { className: 'dshbal-row-label' }, t.toppedUp),
            h('span', { className: 'dshbal-row-value' }, formatAmount(wallet.toppedUp, wallet.currency, language)),
          ),
        )
      }
      if (todaySpent !== null && todaySpent > 0.0005 && ledger !== null) {
        rows.push(
          h(
            'div',
            { className: 'dshbal-row', key: 'today', title: t.note },
            h('span', { className: 'dshbal-row-label' }, `${t.spentSince} ${formatTime(ledger.since, language)}`),
            h('span', { className: 'dshbal-row-value' }, `−${formatAmount(todaySpent, currency, language)}`),
          ),
        )
      }

      const flags = []
      if (insufficient) flags.push(h('span', { className: 'dshbal-flag', 'data-tone': 'error', key: 'funds' }, t.insufficient))
      if (low) flags.push(h('span', { className: 'dshbal-flag', key: 'low' }, t.low))
      if (error !== null && wallet !== null && payload !== null && typeof payload.at === 'number') {
        flags.push(
          h('span', { className: 'dshbal-flag', 'data-tone': 'muted', key: 'stale' }, `${t.stale} ${formatTime(payload.at, language)}`),
        )
      }

      const settingsPanel = showSettings
        ? h(
            'div',
            { className: 'dshbal-settings' },
            h('span', { className: 'dshbal-settings-label' }, t.interval),
            h(
              'select',
              {
                className: 'dshbal-select',
                value: String(settings.intervalMs),
                onChange: (event) => updateSettings({ intervalMs: Number(event.target.value) }),
                'aria-label': t.interval,
              },
              INTERVALS.map((value) => h('option', { value: String(value), key: value }, t.every[value] ?? String(value / 1000))),
            ),
            h('span', { className: 'dshbal-settings-label' }, t.threshold),
            h(
              'select',
              {
                className: 'dshbal-select',
                value: String(settings.threshold),
                onChange: (event) => updateSettings({ threshold: Number(event.target.value) }),
                'aria-label': t.threshold,
              },
              THRESHOLDS.map((value) =>
                h('option', { value: String(value), key: value }, value === 0 ? t.off : formatAmount(value, currency, language)),
              ),
            ),
            h('span', { className: 'dshbal-settings-label' }, t.currency),
            h(
              'select',
              {
                className: 'dshbal-select',
                value: settings.currency,
                onChange: (event) => updateSettings({ currency: event.target.value }),
                'aria-label': t.currency,
              },
              h('option', { value: 'auto' }, t.auto),
              h('option', { value: 'USD' }, 'USD'),
              h('option', { value: 'CNY' }, 'CNY'),
            ),
            h('span', { className: 'dshbal-settings-label' }, t.language),
            h(
              'select',
              {
                className: 'dshbal-select',
                value: settings.language,
                onChange: (event) => updateSettings({ language: event.target.value }),
                'aria-label': t.language,
              },
              h('option', { value: 'auto' }, t.auto),
              h('option', { value: 'ru' }, 'Русский'),
              h('option', { value: 'en' }, 'English'),
              h('option', { value: 'zh' }, '中文'),
            ),
            h(
              'div',
              { className: 'dshbal-settings-wide' },
              h('button', { type: 'button', className: 'dshbal-mini', onClick: resetPosition }, t.resetPosition),
            ),
          )
        : null

      const errorBlock = error !== null ? h('div', { className: 'dshbal-error', role: 'status' }, errorLine(error, t)) : null

      const pill = h(
        'button',
        {
          type: 'button',
          ref: pillRef,
          className: 'dshbal-pill',
          'aria-label': wallet !== null ? `${t.title}: ${amountLabel}` : `${t.title}: ${stateWord}`,
          'aria-expanded': false,
          'aria-haspopup': 'dialog',
          title: t.expand,
          onPointerDown: beginDrag,
          onPointerMove: moveDrag,
          onPointerUp: endDrag,
          onPointerCancel: endDrag,
          onClick: requestOpen,
          onKeyDown: onPillKeyDown,
        },
        h('span', { className: 'dshbal-dot', 'data-tone': tone, 'aria-hidden': true }),
        wallet !== null ? h('span', { className: 'dshbal-pill-label' }, t.pillLabel) : null,
        h('span', { className: 'dshbal-amount' }, wallet !== null ? amountLabel : stateWord),
        wallet !== null ? h('span', { className: 'dshbal-code' }, currency) : null,
      )

      const card = h(
        'div',
        {
          className: 'dshbal-card',
          role: 'dialog',
          'aria-label': t.title,
          tabIndex: -1,
          ref: cardRef,
        },
        h(
          'div',
          {
            className: 'dshbal-head',
            onPointerDown: beginDrag,
            onPointerMove: moveDrag,
            onPointerUp: endDrag,
            onPointerCancel: endDrag,
            onClick: requestCollapse,
          },
          h('span', { className: 'dshbal-head-title' }, t.title),
          h(
            'button',
            {
              type: 'button',
              className: 'dshbal-icon',
              title: t.refresh,
              'aria-label': t.refresh,
              'aria-busy': busy,
              onClick: () => void refresh(true),
              onPointerDown: (event) => event.stopPropagation(),
            },
            ICON_REFRESH,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshbal-icon',
              title: t.settings,
              'aria-label': t.settings,
              'aria-expanded': showSettings,
              onClick: () => setShowSettings((current) => !current),
              onPointerDown: (event) => event.stopPropagation(),
            },
            ICON_SLIDERS,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshbal-icon',
              title: t.collapse,
              'aria-label': t.collapse,
              onClick: () => setOpen(false),
              onPointerDown: (event) => event.stopPropagation(),
            },
            ICON_MINIMIZE,
          ),
        ),
        h(
          'div',
          { className: 'dshbal-big' },
          h('span', { className: 'dshbal-big-value' }, amountLabel),
          wallet !== null ? h('span', { className: 'dshbal-big-code' }, currency) : null,
        ),
        errorBlock,
        wallet !== null ? h('div', { className: 'dshbal-rows' }, rows) : null,
        wallet === null && error === null ? h('div', { className: 'dshbal-muted' }, t.loading) : null,
        flags.length > 0 ? h('div', { className: 'dshbal-flags' }, flags) : null,
        h(
          'div',
          { className: 'dshbal-foot' },
          h(
            'span',
            null,
            payload !== null && typeof payload.at === 'number' ? `${t.updated} ${formatTime(payload.at, language)}` : '',
          ),
          h(
            'span',
            { className: 'dshbal-links' },
            h('a', { className: 'dshbal-link', href: USAGE_URL, target: '_blank', rel: 'noreferrer' }, t.openUsage),
            h('a', { className: 'dshbal-link', href: TOP_UP_URL, target: '_blank', rel: 'noreferrer' }, t.topUp),
          ),
        ),
        settingsPanel,
      )

      return h(
        'div',
        {
          ref: rootRef,
          className: 'dshbal-root',
          style: { ...positionStyle, cursor: dragging ? 'grabbing' : undefined },
          onKeyDown: onRootKeyDown,
        },
        h('style', null, CSS),
        open ? card : pill,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const localeService = ctx.get('locale')
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            { name: 'shell.overlay', id: 'deepseek-balance-hud', order: 40, label: 'DeepSeek balance' },
            (props) => h(BalanceHud, { ...props, localeService }),
          ),
        )
      },
    }
  },
})
