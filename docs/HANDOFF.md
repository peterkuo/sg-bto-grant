# sg-bto-grant 接手紀錄

## 專案定位與地區標記
- **產品名稱**：SG HDB Grant & MSR/TDSR（中文：新加坡組屋津貼與 MSR/TDSR）
- **Slug / Repo**：`sg-bto-grant` / `peterkuo/sg-bto-grant`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（公開清單 `webApps` 投遞須標記 `data-region="SG"`）。
- **語系政策**：依規格於 Beta 期提供 `en` + `zh-CN`（涵蓋 `zh-SG` / `zh-Hans`），其餘首選語系（含 `zh-TW` / `zh-HK`）自動回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標示新加坡適用範圍。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`，僅於「？」彈窗底部）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，並內嵌完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-bto-grant --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-bto-grant
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成獨立 Git 本機初始提交（`main` 分支）與 Local 清單登記，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **預計 GitHub 儲存庫**：`https://github.com/peterkuo/sg-bto-grant`（Public，主分支 `main`）
- **預計 Pages 正式網址**：`https://peterkuo.github.io/sg-bto-grant/`（`main` `/` 根目錄部署，HTTPS 強制）
- **公開清單投遞備註**：收錄時須於 `webApps` 加上 `data-region="SG"` 與低調 `Beta` 標籤，名稱來源見 `tools/directory-names.json`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` EHG 三種申請身份 16 級距邊界、30% MSR vs 55% TDSR 仲裁、HDB 25 年夾限與銀行 30 年 55% LTV、`(A)` 類 `en`+`zh-CN` 語系回退、18 語系 `directory-names.json`、雙導流白名單、離線單檔與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-bto-grant --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-bto-grant`（於 `concurrency-gate` 槽位保護下執行）：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports zero overflow、offline-mode、rapid-clicks）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：新加坡 HDB Enhanced CPF Housing Grant（2024 年 8 月起調升至家庭最高 S$120,000／月入頂限 S$9,000、單身 35+ 最高 S$60,000／頂限 S$4,500、首購+二次購屋按半薪評估）、MAS 30% MSR（HDB／未滿 MOP 之 EC）、MAS 55% TDSR、MAS 壓力測試利率（HDB 貸款 3.0% 評估／2.6% 實際、銀行貸款 4.0% 底線）與 75% LTV（銀行年限 > 25 年降至 55% LTV 與 10% 最低現金首付）。

## 已知限制與下一步
- 未包含 CPF Housing Grant (Resale Families/Singles) 或 Proximity Housing Grant (PHG) 等轉售組屋額外津貼，專注於 EHG 與 MSR/TDSR 核心貸款資格試算。
- 待 GH 發布員統一完成 GitHub 建倉、推送 `main`、啟用 Pages 並投遞 `directory-queue`；日後轉正（移除 `Beta`）前須補足 18 語系介面與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:39:26.248Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-bto-grant（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-bto-grant/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-bto-grant --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
