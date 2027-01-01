# sg-bto-grant 接手紀錄

## 專案定位與地區標記
- **產品名稱**：SG HDB Grant & MSR/TDSR（中文：新加坡組屋津貼與 MSR/TDSR）
- **Slug / Repo**：`sg-bto-grant` / `peterkuo/sg-bto-grant`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（公開清單 `webApps` 投遞須標記 `data-region="SG"`）。
- **語系政策**：依規格於 Beta 期提供 `en` + `zh-CN`（涵蓋 `zh-SG` / `zh-Hans`），其餘首選語系（含 `zh-TW` / `zh-HK`）自動回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標示新加坡適用範圍。
- **目前版本**：`v004 · Beta`（`version.js` 為 `v004`，頁首純文字低調顯示 `v004 · Beta by TaiOne`）。

## A 軌 `calculator-kit` 同位取代紀錄（2027-01-01，v004）
- **R0 狀態**：`docs/LAW-SPEC.md` 通過 `check-law-spec.mjs sg-bto-grant --require-r0-verified`（`R0-VERIFIED`），並複查 HDB / CPF / MAS 官方頁面確認 2024-08-20–2026-12-31 完整 16 級距表、Single 35+ 折半、1st+2nd Timer 折半、MSR 30%、TDSR 55%、HDB 3.0% 壓測 / 2.6% 實際（25 年夾限）、Bank 4.0% 壓測（>25y LTV 55% + 10% 最低現金）。
- **基準與分叉整合**：
  - 舊 `calc.js` SHA-256：`FA93DE56AA7BB0E8C9DD825009440F799D4CE13C34E74C93FFD9E91BE5CA9093`
  - 已整合 `origin/main`（`b71c190` `#helpShareApp`、`a5e1995` `history/v002.html` + `history/index.json`）與先前本機候選修正（`data-region="SG"`、`#language` 移入 `<dialog>`、`syncAmountRange`、`copyTextWithFallback`、`grid-template-columns: minmax(0, 1fr)`）。
- **單倉自包含架構**：
  - 編譯產出 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`（含 `descriptor.json`、`calculator-kit.lock.json`、`runtime/*`、`calc-kit.css`）、`tools/oracles/index.json`（13 組獨立 Oracle）、`tools/batch-profile.json`、`tools/batch-probes.mjs`。
  - `calc.js` 改為 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 薄層 adapter，保留既有公開介面（`normalizeConfig`, `computeEHG`, `pvFromMonthly`, `monthlyFromLoan`, `evaluateScenario`, `buildCurve`）並新增 `LAW_META`、`STORAGE_KEYS`、`DEFAULT_EVAL_DATE`。
  - 完整表達 `LAW-SPEC.md` §3.1 欄位 `continuouslyEmployed12m`（預設 `true`，舊 `state.v1` 無損升級）。

### Parity Matrix 摘要
| 既有功能 / 項目 | 狀態 | 說明 |
|---|---|---|
| 3 申請身份（family / single / mixed）與 16 級距 EHG | `preserved` | 由 `descriptor.json` `lookup.range` 與整數比例計算 |
| MSR 30% / TDSR 55% 雙上限與 4 狀態仲裁 | `preserved` | 精確整數分（cents）運算 |
| HDB 3.0%/2.6% 25 年夾限 & Bank 4.0% LTV 75%/55% | `preserved` | 10^24 精確有理數年金係數表（與浮點 0 差） |
| 銀行 30 年 `Math.floor(maxLoan / 0.55)` | `corrected` | 修正舊版 IEEE-754 少算 S$1 缺陷（如 S$219,934 -> 精確 S$399,880），永久入帳 `SG-BUGFIX-BANK30Y-EXACT-LTV55` |
| `continuouslyEmployed12m` 資格開關 | `improved` | 補齊 `LAW-SPEC.md` §3.1 欄位與 UI 勾選框，舊儲存無損預設 `true` |
| 雙軸互動 SVG 曲線、`inspectIncome`、4 格明細 | `preserved` | 零退步保留 |
| `#share` 結果摘要、`#helpShareApp`、`#resetBtn` Undo | `preserved` | 含 `copyTextWithFallback` execCommand 回退 |
| 儲存鍵 `sg-bto-grant.state.v1` / `.language` 與 `#fragment` | `improved` | 無損升級與回退演練通過；`#fragment` 僅解析公開枚舉／布林欄位，絕不外洩金額 |

## 驗收結果（v004）
- **三方對拍（舊引擎 × 新引擎 × 獨立 Oracle，2,506 組）**：`matched: 2488`、`oracleVerifiedCount: 13/13`、`invariantCheckedCount: 7518/7518`、`regressions: 0`、`bothWrong: 0`、`unexplainedCount: 0`（16 筆差異全數為舊版 IEEE-754 `floor(loan/0.55)` 浮點誤差修正）；變形測試 PASS；突變測試 3/3 攔截 PASS；法規窗口逾界 Fail-closed PASS；遷移與回退演練 PASS。
- `node --test tools/verify.mjs`：21/21 PASS
- `node tools/verify-calc-app.mjs sg-bto-grant --require-law-spec --smoke`：見最終回報
- `node tools/stability-lint.mjs sg-bto-grant --strict`：PASS（0 error, 0 warn）
- `node tools/stability-smoke.mjs sg-bto-grant`：PASS（8/8 gates）
- **雙端截圖自評（評審團 2.1）**：桌機 `1280×800` 與手機 `390×844` 實看截圖零溢位、零重疊、零錯誤；修正 `.num-grid { align-items: start; }` 使左右滑桿水平對齊；**自評 94 / 100（0 P0/P1）**。

## GitHub 儲存庫、Pages 與發布資訊
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-bto-grant（Public，分支 `main`）
- **正式網址**：https://peterkuo.github.io/sg-bto-grant/
- **歷史歸檔**：`history/v001.html`、`history/v002.html`（發布 `v004` 時由 `tools/publish.mjs` 歸檔 `v003.html`）。
- **本機預覽與測試**：
  ```sh
  node tools/offline.mjs
  node --test tools/verify.mjs
  node tools/preview.mjs
  ```

## 已知限制與下一步
- 法規窗口為 `2024-08-20` 至 `2026-12-31`，`reviewDue: 2027-01-15`；後續跨入 2027 年須重新查證 HDB / MAS 官方最新公告後另行更新法規參數。
- 未包含轉售額外津貼（CPF Housing Grant Resale / PHG）或剩餘屋契未達 95 歲之按比例折減。
- 日後轉正（移除 `Beta`）前須補足 18 語系介面與 5 角色黑盒假人驗貨。
