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

## 📥 近期收件區
- 2026-12-27：建立 `v001 · Beta` 初版，完成 EHG 16 級距與 MSR/TDSR/LTV 計算引擎與自動化驗收。
