# MinatoDays｜基隆港四季桌曆

原尺寸 2172 × 724：[日景](https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png) · [夜景](https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png">
  <img width="100%" src="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png" alt="MinatoDays｜基隆港四季桌曆">
</picture>

同一次執行以 `Asia/Taipei` 取一次日期，同時產生日夜兩張 PNG。深色偏好顯示夜景，其餘顯示日景，與造訪時間無關。週日起算，週末為朱紅，雙筆橢圓標出今天。

## 本機操作

安裝 Node.js 22 與 npm，在專案根目錄用 PowerShell 或 Linux 終端執行：

```sh
npm ci
npm test
npm run build
npm run build -- --date 2026-12-22
npm run preview
npm run build
```

- `build` 先暫存並解碼驗證兩張圖，再替換專用輸出目錄 `dist/`。請勿在其中放其他檔案。`--date` 只接受有效的台灣日曆日，不做時區轉換。最後一行還原今天。
- `preview` 不改動 `dist/`。在 `preview/` 產生 2026 年 4、7、10、12 月 22 日的八張原尺寸圖。`seasons.png` 由上至下為春夏秋冬，左日右夜；`paper-comparison.png` 每季先日後夜，左參考右實作，曆紙以原像素並排。
- `npm test` 檢查日期邊界、全年欄位、座標、十六張素材、八張成品、重跑一致性與紙外像素。錯誤時先依訊息核對檔名、尺寸和日期；若 sharp 載入失敗，請在目標平台重新 `npm ci`，勿複製其他平台的 `node_modules` 或略過選用相依套件。

## 素材與排版

正式底圖僅取自 `backgrounds/`。3–5 月 `spring`、6–8 月 `summer`、9–11 月 `autumn`、12–2 月 `winter`，各接 `-day.png` 或 `-night.png`。`references/` 只用於驗收，不讀取圖上的日期。原始[說明](docs/art-guide.md)與[範例](render.mjs)保留供查閱，不是正式建置入口。

[座標](layout.json)以原圖左上為原點，依左上、右上、右下、左下排列。`calendarQuad` 到 `gridQuad` 的兩條上邊之間是月份區，表格使用後者做雙線性插值。需要校正時在 [theme](src/theme.mjs) 依檔名記錄位移，在 [render](src/render.mjs) 套用於座標副本，再比對曆紙；不要修改原始圖或座標。冬季日景右下角採原設定 x=1498，其餘 x=1504。

2026-12-22 驗收：對照原尺寸曆紙後，縮窄並上移標題 4 px、略加寬數字、加粗朱圈。圈比參考圖扁，避免跨格。另核對六週八月與長標題九月，未見切字。冬季日景縮至 850 px 時日期仍可辨，390 px 時橫幅完整但日期較小，建議開啟頂部原圖放大。

字型為 Liberation Serif Bold 2.1.5（Debian `fonts-liberation2`，[SIL OFL 1.1](fonts/LICENSE.txt)），以 opentype.js 轉為向量輪廓，不依賴系統字型。字型授權不適用於個人插畫；本專案未授予插畫開源使用權。

## 發布與故障排查

1. 倉庫須公開、啟用 Actions 並允許內建 `GITHUB_TOKEN` 寫入 `output`。首次推送相關程式或素材到 `main`，或到 [Actions → MinatoDays](https://github.com/MikeYC-Wang/MinatoDays/actions/workflows/calendar.yml) 選 `main`、留空日期並執行 **Run workflow**。不需 PAT。
2. [工作流程](.github/workflows/calendar.yml) 使用唯讀工作安裝、測試與建置。手動指定日期只提供 `calendar` artifact（保留三天）。正式發布由獨立工作首次建立 `output` 或沿用舊歷史，僅共同提交 `dist/calendar-day.png` 和 `dist/calendar-night.png`。無變更跳過，失敗不強推。每天約 9 MB，未計 Git 壓縮一年約 3.4 GB，請監控儲存量。
3. 每天 UTC 16:07、18:17（台北次日 00:07、02:17）執行，第二次補跑。GitHub 排程可能延遲，使用實際執行日。若未更新，先看 Actions 紀錄、分支保護與寫入權限，修正後留空日期重跑。若原圖已更新但個人頁仍舊，可能是 GitHub 圖片代理或瀏覽器快取，稍後再確認。

## 個人頁嵌入

先確認頂部兩張原圖可匿名開啟。在 `MikeYC-Wang/MikeYC-Wang` 的三顆連結按鈕下、`minato-assets/works.svg` 正前方貼上[此片段](docs/profile-snippet.html)，不需另加標題或修改作品卡。

```html
<a href="https://github.com/MikeYC-Wang/MinatoDays">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png">
    <img width="100%" src="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png" alt="MinatoDays｜基隆港四季桌曆">
  </picture>
</a>
```
