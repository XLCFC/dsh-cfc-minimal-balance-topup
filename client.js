window.__ModuleLoader__.load({
  id: 'dsh-cfc-minimal-balance-topup',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    let createPortal = null;
    try {
      createPortal = require('react-dom').createPortal;
    } catch {
      createPortal = null;
    }

    const NS = 'sidebar.balance';
    const CLIENT_VERSION = '1.0.0';
    const POLL_MS = 30_000;
    const DEFAULT_TOP_UP_URL = 'https://platform.deepseek.com/top_up';
    /** Thin space between the currency symbol and the digits. */
    const SYMBOL_GAP = '\u2009';

    const en = {
      label: 'Balance',
      loading: '…',
      unavailable: '—',
      signedOut: 'Not signed in',
      signedOutHint: 'Sign in from Settings → Account',
      refreshHint: 'Click to refresh',
      refreshedAt: 'Updated',
      bonus: 'Bonus',
      error: 'Balance unavailable',
      stale: 'not up to date',
      low: 'low balance',
      topUp: 'Top up',
      topUpHint: 'Opens the official top-up page inside Harness (¥10 and Alipay preselected); click 立即充值 on that page to generate the payment QR code.',
      topUpTitle: 'Top up',
      backToHarness: 'Back to DeepSeek Harness',
      platformLoading: 'Loading the top-up page…',
      platformFailed: 'The top-up page failed to load.',
      platformRetry: 'Retry',
      platformFallback: 'Open in browser',
    };
    const zh = {
      label: '余额',
      loading: '…',
      unavailable: '—',
      signedOut: '未登录',
      signedOutHint: '请在 设置 → 账户 中登录',
      refreshHint: '点击刷新',
      refreshedAt: '更新于',
      bonus: '赠送余额',
      error: '余额暂不可用',
      stale: '数据可能已过期',
      low: '余额偏低',
      topUp: '紧急充值',
      topUpHint: '在 Harness 内打开官方充值页（默认 ¥10 与支付宝），在页内点击「立即充值」即可生成付款二维码。',
      topUpTitle: '紧急充值',
      backToHarness: '返回 DeepSeek Harness',
      platformLoading: '正在加载充值页…',
      platformFailed: '充值页加载失败。',
      platformRetry: '重试',
      platformFallback: '在浏览器中打开',
    };

    const CSS = `
.dsb-row {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-width: 0;
  margin: 8px 0 0;
}
.dsb-chip {
  -webkit-appearance: none;
  appearance: none;
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
  height: 42px;
  margin: 0;
  padding: 0 6px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 1;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease;
}
.dsb-chip:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsb-chip:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsb-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--dsw-alias-label-secondary);
}
.dsb-label { flex: none; color: var(--dsw-alias-label-primary); }
.dsb-amount {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.dsb-amount[data-tone='muted'] { color: var(--dsw-alias-label-secondary); font-weight: 400; }
.dsb-amount[data-tone='danger'] { color: var(--dsw-alias-state-error-primary); font-weight: 700; }
.dsb-topup {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dsb-topup:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dsb-topup:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsb-topup[data-tone='danger'] {
  color: var(--dsw-alias-state-error-primary);
  font-weight: 600;
}
.dsb-topup[data-tone='danger']:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
  color: var(--dsw-alias-state-error-primary);
}
.dsb-rail {
  -webkit-appearance: none;
  appearance: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  width: 36px;
  height: 36px;
  margin: 0;
  padding: 0 2px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  line-height: 1;
  cursor: pointer;
  transition: background-color 120ms ease;
}
.dsb-rail:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsb-rail:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsb-rail-amount {
  max-width: 34px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
}
.dsb-rail-amount[data-tone='danger'] { color: var(--dsw-alias-state-error-primary); }
.dsb-rail-amount[data-tone='muted'] { color: var(--dsw-alias-label-secondary); }
.dsb-stale {
  flex: none;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  color: var(--dsw-alias-state-warn-primary);
}
.dsb-spinner {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1.5px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  animation: dsb-spin 700ms linear infinite;
}
@keyframes dsb-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .dsb-chip, .dsb-rail, .dsb-topup { transition: none; }
  .dsb-spinner, .dsb-platform-spinner { animation: none; }
}

/* In-app official top-up page (desktop Platform bridge). */
.dsb-platform {
  position: fixed;
  inset: 0;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
}
html[data-windows-titlebar] .dsb-platform {
  padding-top: var(--dsh-windows-titlebar-height);
}
.dsb-platform-head {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  height: 48px;
  flex: none;
  padding: 6px 16px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.dsb-platform-back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
  cursor: pointer;
}
.dsb-platform-back:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsb-platform-back:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsb-platform-chevron { font-size: 18px; line-height: 1; }
.dsb-platform-viewport { position: relative; flex: 1 1 auto; min-height: 0; }
.dsb-platform-status {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 14px;
}
.dsb-platform-spinner {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  animation: dsb-spin 900ms linear infinite;
}
.dsb-platform-failure { color: var(--dsw-alias-label-tertiary); }
.dsb-platform-retry {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.dsb-platform-retry:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsb-platform-retry:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsb-platform-fallback { color: var(--dsw-alias-label-secondary); font-size: 13px; }
`;

    function walletIcon(size) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block' },
      },
      h('rect', { x: 1.75, y: 3.5, width: 12.5, height: 9.25, rx: 2.4 }),
      h('path', { d: 'M1.75 6.6h12.5', strokeLinecap: 'round' }),
      h('circle', { cx: 11.2, cy: 8.9, r: 1.05, fill: 'currentColor', stroke: 'none' }));
    }

    function groupWhole(value, locale) {
      try {
        return new Intl.NumberFormat(locale || undefined, { maximumFractionDigits: 0 }).format(value);
      } catch {
        return String(value);
      }
    }

    function parseAmount(raw) {
      const text = typeof raw === 'number' ? String(raw) : String(raw ?? '').trim();
      const match = /^([+-]?)(\d+)(?:\.(\d*))?$/.exec(text);
      if (!match) return null;
      return { negative: match[1] === '-', whole: match[2], fraction: match[3] || '' };
    }

    function moneyUnit(wallet) {
      const currency = wallet && wallet.currency;
      const prefix = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : currency || '';
      return prefix ? prefix + SYMBOL_GAP : '';
    }

    function formatWallet(wallet, locale) {
      const unit = moneyUnit(wallet);
      const parsed = parseAmount(wallet && wallet.balance);
      if (!parsed) return unit + '—';
      const truncated = (parsed.fraction + '00').slice(0, 2);
      const whole = Number(parsed.whole);
      const cents = Number(truncated);
      const extra = /[1-9]/.test(parsed.fraction.slice(2));
      if (whole === 0 && cents === 0 && !extra) return unit + '0.00';
      if (parsed.negative) {
        if (whole === 0 && cents === 0) return '-' + unit + '0.01';
        return '-' + unit + groupWhole(whole, locale) + '.' + truncated;
      }
      if (whole === 0 && cents === 0) return '<' + unit + '0.01';
      return unit + groupWhole(whole, locale) + '.' + truncated;
    }

    function compactWallet(wallet, locale) {
      const unit = moneyUnit(wallet);
      const parsed = parseAmount(wallet && wallet.balance);
      if (!parsed) return unit + '—';
      const whole = Number(parsed.whole);
      if (whole === 0 && !/[1-9]/.test(parsed.fraction)) return unit + '0';
      if (whole === 0) return '<' + unit + '1';
      return (parsed.negative ? '-' : '') + unit + groupWhole(whole, locale);
    }

    function walletTone(wallet) {
      const numeric = Number(wallet && wallet.balance);
      return Number.isFinite(numeric) && numeric < 2 ? 'danger' : 'normal';
    }

    /** The desktop preload bridge that owns the single native Platform view, when this renderer has one. */
    function platformBridge() {
      try {
        const bridge = globalThis.dshPlatform;
        if (bridge
          && typeof bridge.open === 'function'
          && typeof bridge.setBounds === 'function'
          && typeof bridge.close === 'function') return bridge;
      } catch {
        /* plain browser renderer */
      }
      return null;
    }

    function createTopUpStore() {
      let snapshot = { open: false, tick: 0 };
      const listeners = new Set();
      const publish = () => {
        for (const listener of Array.from(listeners)) listener();
      };
      return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
        open() {
          if (snapshot.open) return;
          snapshot = { open: true, tick: snapshot.tick };
          publish();
        },
        finish() {
          if (!snapshot.open) return;
          snapshot = { open: false, tick: snapshot.tick + 1 };
          publish();
        },
      };
    }

    const topUpStore = createTopUpStore();

    function useTopUp() {
      const [snapshot, setSnapshot] = React.useState(topUpStore.getSnapshot());
      React.useEffect(() => topUpStore.subscribe(() => setSnapshot(topUpStore.getSnapshot())), []);
      return snapshot;
    }

    function PlatformHost(props) {
      const state = useTopUp();
      if (!state.open) return null;
      return h(PlatformFrame, { t: props.t });
    }

    function PlatformFrame({ t }) {
      const back = React.useRef(null);
      const viewport = React.useRef(null);
      const [attempt, setAttempt] = React.useState(0);
      const [status, setStatus] = React.useState('loading');

      React.useEffect(() => {
        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        if (back.current) back.current.focus();
        const onKeyDown = event => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          topUpStore.finish();
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
          if (previous && previous.isConnected) previous.focus();
        };
      }, []);

      React.useEffect(() => {
        const bridge = platformBridge();
        const element = viewport.current;
        if (!bridge || !element) {
          setStatus('failed');
          return undefined;
        }
        let cancelled = false;
        const bounds = () => {
          const rect = element.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        };
        const fail = () => {
          if (!cancelled) setStatus('failed');
        };
        setStatus('loading');
        bridge.open('top-up', bounds()).then(() => {
          if (!cancelled) setStatus('loaded');
        }, fail);
        let observer;
        try {
          observer = new ResizeObserver(() => {
            bridge.setBounds(bounds()).catch(fail);
          });
          observer.observe(element);
        } catch {
          observer = undefined;
        }
        return () => {
          cancelled = true;
          if (observer) observer.disconnect();
          bridge.close().catch(() => {
            /* window teardown may remove the IPC receiver before React unmounts */
          });
        };
      }, [attempt]);

      const content = h('div', {
        className: 'dsb-platform',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('topUpTitle'),
      },
      h('style', { 'data-dsh-plugin': NS + '-platform' }, CSS),
      h('header', { className: 'dsb-platform-head', 'data-window-drag': true },
        h('button', {
          ref: back,
          type: 'button',
          className: 'dsb-platform-back',
          onClick: () => topUpStore.finish(),
        },
        h('span', { className: 'dsb-platform-chevron', 'aria-hidden': 'true' }, '‹'),
        t('backToHarness'))),
      h('div', { className: 'dsb-platform-viewport', ref: viewport },
        status === 'loading'
          ? h('div', { className: 'dsb-platform-status' },
            h('span', { className: 'dsb-platform-spinner', 'aria-hidden': 'true' }),
            h('span', null, t('platformLoading')))
          : status === 'failed'
            ? h('div', { className: 'dsb-platform-status' },
              h('span', { className: 'dsb-platform-failure' }, t('platformFailed')),
              h('button', {
                type: 'button',
                className: 'dsb-platform-retry',
                onClick: () => setAttempt(value => value + 1),
              }, t('platformRetry')),
              h('a', {
                className: 'dsb-platform-fallback',
                href: DEFAULT_TOP_UP_URL,
                target: '_blank',
                rel: 'noreferrer noopener',
              }, t('platformFallback')))
            : null));

      return createPortal ? createPortal(content, document.body) : content;
    }

    async function readBalance(ctx) {
      let account;
      try {
        account = ctx.get('remote.account');
      } catch {
        account = undefined;
      }
      if (!account) {
        const remote = ctx.remote ?? ctx.get('remote');
        try {
          account = remote && remote.account;
        } catch {
          account = undefined;
        }
      }
      if (!account || typeof account.getBalance !== 'function') {
        return { phase: 'unavailable' };
      }
      let snapshot;
      try {
        snapshot = ctx.locale.getSnapshot();
      } catch {
        snapshot = undefined;
      }
      let result;
      try {
        result = await account.getBalance({
          version: CLIENT_VERSION,
          locale: snapshot && snapshot.active ? snapshot.active : 'en',
          timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
        });
      } catch (error) {
        return { phase: 'error', message: String((error && error.message) || error) };
      }
      if (!result || result.ok !== true) {
        const failure = result && result.error;
        return {
          phase: 'error',
          message: failure && failure.code ? String(failure.code) : 'account balance failed',
        };
      }
      const value = result.value;
      if (value === null || value === undefined) return { phase: 'signedOut' };
      if (value.status !== 'ready') return { phase: 'error' };
      let links = null;
      try {
        const state = await account.getState();
        if (state && state.ok === true && state.value && state.value.links) links = state.value.links;
        else if (state && state.links) links = state.links;
      } catch {
        /* keep the fallback top-up URL */
      }
      return {
        phase: 'ready',
        wallets: Array.isArray(value.value) ? value.value : [],
        bonusWallets: Array.isArray(value.bonusWallets) ? value.bonusWallets : [],
        at: Date.now(),
        links,
      };
    }

    function useLocaleId(ctx) {
      const [id, setId] = React.useState(() => {
        try {
          return ctx.locale.getSnapshot().active;
        } catch {
          return 'en';
        }
      });
      React.useEffect(() => ctx.locale.subscribe(() => {
        try {
          setId(ctx.locale.getSnapshot().active);
        } catch {
          /* keep the previous locale */
        }
      }), [ctx]);
      return id;
    }

    function ChipView(props) {
      const { wide, t, localeId, read } = props;
      const [view, setView] = React.useState({ phase: 'loading' });
      const [busy, setBusy] = React.useState(false);
      const mounted = React.useRef(true);
      const lastRead = React.useRef(0);

      React.useEffect(() => {
        mounted.current = true;
        return () => {
          mounted.current = false;
        };
      }, []);

      const refresh = React.useCallback(async (manual) => {
        if (manual) setBusy(true);
        let next;
        try {
          next = await read();
        } catch (error) {
          next = { phase: 'error', message: String((error && error.message) || error) };
        }
        if (!mounted.current) return;
        if (next.phase === 'ready') lastRead.current = Date.now();
        setView(previous => {
          const failed = next.phase === 'error' || next.phase === 'unavailable';
          if (failed && previous.phase === 'ready') return { ...previous, stale: true };
          return next;
        });
        if (manual) setBusy(false);
      }, [read]);

      React.useEffect(() => {
        refresh(false);
        const timer = setInterval(() => {
          refresh(false);
        }, POLL_MS);
        const onVisible = () => {
          if (document.visibilityState === 'visible') refresh(false);
        };
        const onFocus = () => {
          if (Date.now() - lastRead.current > 20_000) refresh(false);
        };
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('focus', onFocus);
        return () => {
          clearInterval(timer);
          document.removeEventListener('visibilitychange', onVisible);
          window.removeEventListener('focus', onFocus);
        };
      }, [refresh]);

      const topUp = useTopUp();
      React.useEffect(() => {
        if (topUp.tick > 0) refresh(true);
      }, [topUp.tick, refresh]);

      if (view.phase === 'unavailable') return null;

      const ready = view.phase === 'ready';
      const wallets = ready ? view.wallets : [];
      const primary = wallets.length > 0 ? wallets[0] : null;
      const amount = primary ? formatWallet(primary, localeId) : null;
      const stale = ready && view.stale === true;
      const low = primary ? walletTone(primary) === 'danger' : false;
      const tone = amount === null ? 'muted' : stale ? 'muted' : low ? 'danger' : 'normal';
      const railAmount = primary ? compactWallet(primary, localeId) : null;

      let quick = null;
      if (view.phase === 'loading') quick = t('loading');
      else if (view.phase === 'signedOut') quick = t('signedOut');
      else quick = t('unavailable');

      const details = [];
      for (const wallet of wallets) details.push(formatWallet(wallet, localeId));
      const bonus = (ready ? view.bonusWallets : [])
        .filter(wallet => Number(wallet && wallet.balance) > 0)
        .map(wallet => formatWallet(wallet, localeId));
      if (bonus.length > 0) details.push(t('bonus') + ': ' + bonus.join(' · '));
      if (ready && view.at) {
        let time = '';
        try {
          time = new Date(view.at).toLocaleTimeString(localeId || undefined, { hour12: false });
        } catch {
          time = new Date(view.at).toLocaleTimeString();
        }
        details.push(t('refreshedAt') + ' ' + time);
      }
      if (stale) details.push(t('stale'));
      if (view.phase === 'signedOut') details.push(t('signedOutHint'));
      if (view.phase === 'error') details.push(t('error'));
      details.push(t('refreshHint'));
      const title = details.join('\n');

      const statusWord = amount !== null ? amount : view.phase === 'error' ? t('error') : quick;
      const spoken = [t('label'), statusWord];
      if (low && !stale) spoken.push(t('low'));
      if (stale) spoken.push(t('stale'));
      const ariaLabel = spoken.filter(Boolean).join(', ');

      if (!wide) {
        const railContent = busy
          ? h('span', { className: 'dsb-spinner', 'aria-hidden': 'true' })
          : railAmount !== null
            ? h('span', { className: 'dsb-rail-amount', 'data-tone': tone }, railAmount)
            : walletIcon(14);
        return h(React.Fragment, null,
          h('style', { 'data-dsh-plugin': NS }, CSS),
          h('button', {
            type: 'button',
            className: 'dsb-rail',
            title,
            'aria-label': ariaLabel,
            onClick: () => refresh(true),
          }, railContent));
      }

      const topUpUrl = (view.links && view.links.topUpUrl) || DEFAULT_TOP_UP_URL;
      const openTopUp = () => {
        if (platformBridge()) {
          topUpStore.open();
          return;
        }
        window.open(topUpUrl, '_blank', 'noopener,noreferrer');
      };

      return h(React.Fragment, null,
        h('style', { 'data-dsh-plugin': NS }, CSS),
        h('div', { className: 'dsb-row' },
          h('button', {
            type: 'button',
            className: 'dsb-chip',
            title,
            'aria-label': ariaLabel,
            onClick: () => refresh(true),
          },
          h('span', { className: 'dsb-icon', 'aria-hidden': 'true' },
            busy ? h('span', { className: 'dsb-spinner' }) : walletIcon(16)),
          h('span', { className: 'dsb-label' }, t('label')),
          h('span', { className: 'dsb-amount', 'data-tone': tone },
            amount !== null ? amount : quick),
          stale ? h('span', { className: 'dsb-stale', 'aria-hidden': 'true' }, '!') : null),
          h('button', {
            type: 'button',
            className: 'dsb-topup',
            'data-tone': low ? 'danger' : 'normal',
            title: t('topUpHint'),
            onClick: openTopUp,
          }, t('topUp'))));
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'balance: dictionaries');
      const read = () => readBalance(ctx);
      const Entry = props => h(ChipView, { ...props, read, localeId: useLocaleId(ctx) });
      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'account-balance-chip',
        order: -10,
        locale: NS,
      }, Entry));
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'account-balance-topup',
        order: 100,
        locale: NS,
      }, PlatformHost));
    }

    return { inject: ['slots', 'locale', 'remote'], apply };
  },
});
