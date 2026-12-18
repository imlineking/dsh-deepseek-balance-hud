# DeepSeek balance HUD

A floating HUD widget for DeepSeek Harness (DSH) Desktop that keeps your DeepSeek
account balance visible at all times — no need to open platform.deepseek.com.

**Languages:** [English](README.md) · [Русский](README.ru.md) · [中文](README.zh.md)

## Features

- Compact pill in the bottom-right corner: balance and currency; the dot colour shows
  normal / low balance / error / stale data.
- Click the pill to open the card: topped-up and bonus balances, estimated spend since
  the widget started watching, last update time, **Usage** and **Top up** links.
- Gear opens settings: refresh interval (30 s – 15 min), low-balance threshold, currency
  (auto / USD / CNY), interface language (auto / Русский / English / 中文), reset position.
- The widget remembers where you dragged it; Esc, the collapse button, clicking the
  header and clicking outside the card all collapse it back to the pill.
- The interface speaks Russian, English and Chinese and follows the DSH/system locale
  automatically (a Russian system gets Russian even though DSH itself ships zh/en).

## How it works

- The Host half of the plugin reads the DeepSeek API key already stored in DSH
  (`DEEPSEEK_API_KEY`, falling back to the `DEEPSEEK_API_KEY` environment variable) and
  requests `GET https://api.deepseek.com/user/balance`.
- The key never leaves the Host: the browser only receives the amount and currency over
  the authenticated `/api` channel.
- Responses are cached for 15 seconds, so several windows do not hammer the API.
- "Spent since HH:MM" is an estimate from balance changes while the widget is running
  (balance down — spend, balance up — top-up). Exact platform spending is only available
  in the DeepSeek web dashboard, not through the API key.

## Install

**From GitHub (recommended):**

1. Open DSH Desktop → **Plugins** → **Add plugin**.
2. Choose **Install a third-party plugin** and paste the repository address:
   `https://github.com/imlineking/dsh-deepseek-balance-hud`.
3. Install and make sure the plugin row is enabled.

**From a local folder:** click **Add plugin** and point it to the unpacked plugin
directory (the one with `package.json`).

**From a release tarball:** download `dsh-deepseek-balance-hud-1.0.0.tgz` from the
[Releases](https://github.com/imlineking/dsh-deepseek-balance-hud/releases) page and pass
the file to the same **Add plugin** dialog.

> Requires DSH Desktop with plugin support (`engines.dsh`: `^0.2.3-alpha.4`) and a
> DeepSeek API key saved in DSH: **Settings → Models → DeepSeek API key**.

## Settings

Everything is configured inside the widget (gear icon). Settings and position are stored
in the page's local storage; the API key is not part of the widget settings.

## Limitations

- The balance is the DeepSeek wallet behind the API key (topped-up + granted). Wallets in
  different currencies are shown one at a time: USD is preferred, otherwise the first
  wallet available.
- "Today" is an estimate, not the platform's exact figure.
- The widget sends nothing to any model and changes no user data; disabling the plugin
  removes the widget and its route.

## License

MIT — see [LICENSE](LICENSE).
