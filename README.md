# MinatoDays V2｜Living Harbor Calendar

原尺寸 2172 × 724：動態 [日景](https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.svg) · [夜景](https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.svg) ｜ 靜態 [日景](https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png) · [夜景](https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png)

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.svg">
  <img width="100%" src="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.svg" alt="MinatoDays — Living Harbor Calendar by Mike Wang">
</picture>

同一次執行以 `Asia/Taipei` 取一次日期，同時產生日夜兩組 SVG 和 PNG。深色偏好顯示夜景，其餘顯示日景，與造訪時間無關。減少動態效果時優先使用 PNG。週日起算，週末為朱紅，雙筆手繪圈標出今天。

## 本機操作

安裝 Node.js 22 與 npm，在專案根目錄用 PowerShell 或 Linux 終端執行：

```sh
npm ci
npm test
npm run build
npm run build -- --date 2026-12-22
npm run preview
npm run build
npm run dev
```

- `build` 先暫存並解碼驗證四張圖，再替換專用輸出目錄 `dist/`。請勿在其中放其他檔案。`--date` 只接受有效的台灣日曆日，不做時區轉換。不帶參數即可還原今天。
- `preview` 不改動 `dist/`。在 `preview/` 產生 2026 年 4、7、10、12 月 22 日的八組 SVG、PNG 和預覽頁。`seasons.png` 由上至下為春夏秋冬，左日右夜；`paper-comparison.png` 每季先日後夜，左參考右實作。
- `dev` 啟動 [本機預覽](http://localhost:4173/)，僅綁定本機。`preview/index.html` 也會導向此服務。切換季節使用示例日；自訂日期則自動選季節。可切換原圖、靜態、動畫，逐層停用、暫停、重播、檢查遮罩及錨點，並模擬 850/390 px 寬度。以 Ctrl+C 停止服務。單張 SVG 可不經服務直接開啟。
- `npm test` 檢查日期邊界、全年欄位、座標、原始素材、重跑一致性、SVG 內嵌資源與 PNG 印刷區外像素。錯誤時先依訊息核對檔名、尺寸和日期；若 sharp 載入失敗，請在目標平台重新 `npm ci`，勿複製其他平台的 `node_modules` 或略過選用相依套件。
- `npm run check:motion` 在 `preview` 後執行。需安裝 Chrome（或設定 `CHROME_CHANNEL=msedge`）。Playwright 會自行啟停臨時服務，檢查八種背景的 0、1、3、5、10、15、30、60 秒與呼吸、雙耳、船位高點，對照各循環交界的可見變換、書本、山坡文字及署名。截圖在 `preview/checks/`。另測 `img`、深色 `picture` 與預覽控制。這不代表 GitHub 已驗證。

## 動畫與圖層維護

靜態版使用原始無損底圖；動態版使用一次性製作的 JPEG 97、4:4:4 補底與裁切透明 PNG。每張 SVG 以 `defs`、`use` 內嵌素材，靠 SMIL 播放，不載入網路資源、腳本或系統字型。八張 SVG 約 2.76–3.01 MB。沒有動畫支援時保留原位圖層及完整朱圈。

[動態設定](src/motion.mjs) 管理 `enabled`、秒數、振幅、透明度、延遲與位置。`scenes` 對應各景杯口、紙角、天空、海面、雲與船型。編輯輪廓後才需 `npm run layers`，再重跑預覽與測試；提交 `layers/` 的產出，不要在排程重做去背。改速度或顏色不需重切素材。[圖層製作](tools/layers.mjs) 用局部輪廓分離原畫、以鄰近紋理補底；[動畫組合](src/animation.mjs) 與[印刷圖形](src/ink.mjs) 分開維護。

| 動作 | 實作 |
|---|---|
| 呼吸 | 4.6 秒，遮罩內的背部和胸腹以下緣為錨點，吸氣、停留、吐氣，尾部漸隱銜接。 |
| 雙耳 | 獨立耳根與透明遮罩，11.8 / 16.4 秒錯開，短暫旋轉回彈。 |
| 蒸氣 | 五道錯時上升曲線；六張有原始蒸氣的圖另外分離半透明印刷層，夏景保留原杯內冰塊。 |
| 波光 | 海面剪裁內 44 組移動短線，日夜分色。 |
| 船隻 | 原船分層、局部碼頭遮擋、浮沉與輕微側傾。原圖船長大於可用航道，採 30 秒、22 px 靠泊往返漂移，並非單向穿越港口。高倍率下可看見局部補底與原畫細節差異。 |
| 薄雲 | 天空剪裁內的淡色版畫輪廓，45 秒漂移，不移動整片天空。 |
| 燈光 | 局部遮罩與暖色徑向漸層，7.8 秒，日景強度為夜景的 45%。 |
| 朱圈 | 0.35 秒後以虛線偏移分兩筆畫出，1.75 秒完成並保留，PNG 直接印完整筆觸。 |
| 紙角 | 原圖右上紙角配局部陰影，3.1 秒後開始，每 13 秒微抬約 1.37 秒。 |

靜態署名 `MIKE WANG` 用 [Cinzel SemiBold](fonts/Cinzel-OFL.txt) 600（Google Fonts，SIL OFL 1.1），以實際字框置中於 (1086, 672)，金線和菱形均為路徑。秋季原畫中央有楓葉，保留原葉並在其上落款。

## 素材與排版

正式底圖僅取自 `backgrounds/`。3–5 月 `spring`、6–8 月 `summer`、9–11 月 `autumn`、12–2 月 `winter`，各接 `-day.png` 或 `-night.png`。`references/` 只用於驗收，不讀取圖上的日期。原始[說明](docs/art-guide.md)與[範例](render.mjs)保留供查閱，不是正式建置入口。

[座標](layout.json)以原圖左上為原點，依左上、右上、右下、左下排列。`calendarQuad` 到 `gridQuad` 的兩條上邊之間是月份區，表格使用後者做雙線性插值。需要校正時在 [theme](src/theme.mjs) 依檔名記錄位移，在 [render](src/render.mjs) 套用於座標副本，再比對曆紙；不要修改原始圖或座標。冬季日景右下角採原設定 x=1498，其餘 x=1504。

2026-12-22 驗收：對照原尺寸曆紙後，縮窄並上移標題 4 px、略加寬數字、加粗朱圈。圈比參考圖扁，避免跨格。另核對六週八月與長標題九月，未見切字。冬季日景縮至 850 px 時日期仍可辨，390 px 時橫幅完整但日期較小，建議開啟頂部原圖放大。

字型為 Liberation Serif Bold 2.1.5（Debian `fonts-liberation2`，[SIL OFL 1.1](fonts/LICENSE.txt)），以 opentype.js 轉為向量輪廓，不依賴系統字型。字型授權不適用於個人插畫；本專案未授予插畫開源使用權。

## 發布與故障排查

1. 倉庫須公開、啟用 Actions 並允許內建 `GITHUB_TOKEN` 寫入 `output`。首次推送相關程式或素材到 `main`，或到 [Actions → MinatoDays](https://github.com/MikeYC-Wang/MinatoDays/actions/workflows/calendar.yml) 選 `main`、留空日期並執行 **Run workflow**。不需 PAT。
2. [工作流程](.github/workflows/calendar.yml) 使用唯讀工作安裝、測試與建置。手動指定日期只提供 `calendar` artifact（保留三天）。正式發布由獨立工作首次建立 `output` 或沿用舊歷史，僅共同提交 `dist/calendar-{day,night}.{png,svg}`。無變更跳過，失敗不強推。每天約 15 MB，未計 Git 壓縮一年約 5.5 GB，請監控儲存量。
3. 每天 UTC 16:07、18:17（台北次日 00:07、02:17）執行，第二次補跑。GitHub 排程可能延遲，使用實際執行日。若未更新，先看 Actions 紀錄、分支保護與寫入權限，修正後留空日期重跑。若原圖已更新但個人頁仍舊，可能是 GitHub 圖片代理或瀏覽器快取，稍後再確認。

## 個人頁嵌入

V2 首次發布後，先確認頂部四張原圖都可匿名開啟，再於 GitHub 專案首頁實測日夜動畫及減少動態效果。尚未發布前，遠端只有 V1 PNG。確認後在 `MikeYC-Wang/MikeYC-Wang` 的三顆連結按鈕下、`minato-assets/works.svg` 正前方貼上[此片段](docs/profile-snippet.html)，不需另加標題或修改作品卡。

```html
<a href="https://github.com/MikeYC-Wang/MinatoDays">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png">
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.svg">
    <img width="100%" src="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.svg" alt="MinatoDays — Living Harbor Calendar by Mike Wang">
  </picture>
</a>
```

若平台不播放 SVG，可先切換成純 PNG：

```html
<a href="https://github.com/MikeYC-Wang/MinatoDays">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png">
    <img width="100%" src="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png" alt="MinatoDays｜基隆港四季桌曆">
  </picture>
</a>
```
