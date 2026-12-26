# SG HDB Grant & MSR/TDSR (`sg-bto-grant`)

**Live App**: https://peterkuo.github.io/sg-bto-grant/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Singapore homebuyers (`SG` region only). Computes HDB **Enhanced CPF Housing Grant (EHG)** tiers up to **S$120,000**, **30% MSR** (Mortgage Servicing Ratio), and **55% TDSR** (Total Debt Servicing Ratio) loan eligibility under MAS stress-test interest rates (**3.0%** HDB loan / **4.0%** bank loan), plus **75% / 55% LTV** flat price ceilings and downpayment breakdowns.

> **Disclaimer**: For local estimation reference only — not official HDB, CPF, MAS, legal, tax, or financial advice. Policy constants reflect Singapore HDB EHG (effective Aug 2024–2026) and MAS residential lending limits.

## Features

- **Enhanced CPF Housing Grant (EHG) Calculator**: Covers **First-Timer Families** (up to S$120k, S$9,000 income ceiling), **Singles 35+** (up to S$60k, S$4,500 ceiling), and **First-Timer + Second-Timer Couples** (half-income assessed on the Singles scale), including next-bracket cliff hints.
- **30% MSR & 55% TDSR Dual Cap Engine**: Enter gross monthly household income and existing monthly debts (car, student, personal loans, credit cards) to see which ceiling binds your maximum monthly mortgage and loan quantum.
- **HDB Loan vs. Bank Loan Stress-Test Comparison**: Evaluates HDB loans at the **3.0%** assessment floor (showing estimated **2.6%** actual monthly instalment, clamped at 25-year tenure) and bank loans at the **4.0%** MAS stress-test floor (75% LTV up to 25 years with 5% minimum cash; 55% LTV at 30 years with 10% minimum cash).
- **Interactive SVG Step & Loan Curve**: Visualizes EHG grant step-downs against maximum loan capacity from S$500 to S$14,000 monthly household income.
- **100% Local & Offline**: All inputs and preferences stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports English (`en`) and Simplified Chinese (`zh-CN` / `zh-SG`) UI per `(A)`-class region-specific rules (`SG`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sg-bto-grant/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
