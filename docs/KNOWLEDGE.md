# sg-bto-grant 知識庫

## 🎯 願景、憲法與真人原話
- 鎖定新加坡首次／混合購屋族群在申請 HDB BTO 或轉售組屋前最痛的雙重門檻試算：一邊是依 16 級距驟降的 **Enhanced CPF Housing Grant (EHG)**，另一邊是受 **30% MSR**、**55% TDSR** 與 **MAS 壓力測試利率（HDB 3.0% / Bank 4.0%）** 及 **75% LTV** 限制的可貸額度。
- 遵循 `webapp-kit/docs/TASTE.md` 與 `(A)` 類硬地區規範（`data-region="SG"`）：首屏 1 秒可用、零外部 CDN、零上傳隱私底線、主頁結果區設分享鈕、作品主頁連結 `#moreApps` 僅置於「？」彈窗底部。

## 💡 給人看的技術真相與決策依據
- **EHG 三類申請身份數學等價關係**：HDB 官方 Singles 35+ 級距（最高 S$60k、頂限 S$4,500）恰好為 Family 級距（最高 S$120k、頂限 S$9,000）收入上限與津貼金額各折半；而 First-Timer + Second-Timer 夫妻依 HDB 規則是以家庭總月入折半去查 Singles 級距（因此總月入頂限仍為 S$9,000、折半後 ≤ S$4,500），數學上等價於依 Family 級距查表後津貼折半。
- **貸款年限與 LTV 連動**：HDB 建屋局貸款最長年限鎖定 25 年（選 30 年時引擎自動夾限至 25 年並提示），銀行貸款選 30 年雖可行但依 MAS 規範 LTV 會由 75% 降至 55%（且最低現金首付由 5% 升至 10%）。
- **簡體中文與繁體中文回退**：依 `languages.md` 首選語言唯一決定原則，僅 `zh-CN` / `zh-SG` / `zh-Hans` / `zh` 對應 `zh-CN`，`zh-TW` / `zh-HK` / `zh-Hant` 不自動轉成簡體而一律回退 `en`。

## ⭐ 核心決策與踩坑解法
- `offline.html` 白名單同時精確放行 `https://peterkuo.github.io/webApps/`（`#moreApps`）與 `https://peterkuo.github.io/webApps/feedback/`（`#feedback`），`tools/verify.mjs` 並強制驗證主頁不含 `#moreApps`。
- **固定利率年金因子表（10^24 有理數）**：`calculator-kit` 尚未內建「已知月供反求現值 `pvFromMonthly`」原語，透過將 HDB/Bank 4 種年限的精確有理數年金係數（scale 10^24，對 `Math.pow` 0 誤差）寫入 `descriptor.json` `params.sg2026`，即可 100% 合法以 `lookup.exact` + `math.mulDivRound` 表達並保證零浮點漂移。
- **抓出舊版 `Math.floor(maxLoan / 0.55)` IEEE-754 缺陷**：當銀行 30 年（55% LTV）`maxLoan` 為 11 倍數（如 S$219,934），舊版因 `0.55` 二進位浮點誤差少算 S$1（S$399,879 vs 精確 S$399,880）；已改採 `math.mulDivRound(maxLoan, 100, 55, 'FLOOR')` 根治並入帳 `SG-BUGFIX-BANK30Y-EXACT-LTV55`。
- **`offline.html` / `history.mjs` 正則禁忌**：`/(?:href|src)\s*=/i` 會誤撞 `const src = ...` 變數命名，撰寫離線腳本時避用 `src` 作為區域變數名。

## 📥 近期收件區
- 2027-01-01：完成 A 軌 `calculator-kit` 同位取代（`v004 · Beta`），整合 `origin/main` `#helpShareApp` 與 `history/v002.html`，補齊 `continuouslyEmployed12m` 開關，通過 2,506 組三方對拍、`verify.mjs` 21/21、`verify-calc-app.mjs --require-law-spec --smoke`、`stability-lint --strict` 0/0 與 `stability-smoke` 8/8。
- 2026-12-27：建立 `v001 · Beta` 初版，完成 EHG 16 級距與 MSR/TDSR/LTV 計算引擎與自動化驗收。
