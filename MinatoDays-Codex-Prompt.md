# MinatoDays 開發指令｜基隆港四季桌曆

請在目前 VS Code 工作區直接實作完整專案，從檢查素材、撰寫程式、執行測試到輸出可檢視的 PNG。請用繁體中文回報。先看現有檔案與 git status，保留使用者未提交的修改。完成本機工作即可，這次不推送、不開遠端倉庫、不修改個人頁。

## 1. 成品

目標倉庫預設為 MikeYC-Wang/MinatoDays。這是獨立的 GitHub Profile README 圖片產生器。成品放在 MikeYC-Wang/MikeYC-Wang 的三顆連結按鈕下方、Selected Works 標題正上方，滿版、單張、3:1。插畫裡的實體桌曆就是日期介面。不要另加標題列、卡片、按鈕、Logo、日期徽章或白色外框。既有 Minato、PerPetsStore 兩張作品卡及下方內容維持原樣。

每次執行依同一個台北日期產生兩張 2172 × 724 靜態 PNG。季節依月份，日夜依讀者的 prefers-color-scheme。深色偏好用夜景，其他情況用日景。不要依執行時間只產生其中一張。第一版專注還原原畫，無須動畫、前端框架、API、DB、Docker 或常駐服務。

## 2. 先確認素材

尋找同時含 backgrounds/、references/、layout.json、render.mjs 的目錄，可能是根目錄或 MinatoDays/。若只有 MinatoDays-Art.zip，先在工作區內解壓至新目錄，拒絕越界路徑，避免覆寫既有檔案。多份素材時優先使用工作區根目錄的完整版本。保留原始 PNG、座標檔、範例程式與原說明。若根目錄已含素材版 README.md，先將原文保存到 docs/art-guide.md 再整合專案說明。不要重複提交 ZIP 和解壓內容。

- backgrounds/ 是唯一正式底圖來源。references/ 只用於比對。兩邊都要有 spring、summer、autumn、winter 各自搭配 -day.png、-night.png 的八張圖。
- 檢查尺寸與解碼、layout.json 的 width、height、assets[key].calendarQuad 和 gridQuad。key 是不含副檔名的檔名。確認每個四邊形有四個有效點、順序正確、無交叉且在圖內。明確列出缺少或損壞的檔案，勿用假圖代替。
- 先看八張參考圖和空白曆面，尤其冬季日景。原插畫包含兩耳完整的熟睡柴犬、圍巾、收音機、黃銅檯燈、雙環桌曆、日出海浪、基隆港窗景、茶杯及鋼筆。完整保留底圖，禁止重繪、裁切、拉伸、重新調色、疊濾鏡或扭曲整張圖。只在空白紙面疊印文字、格線和今天的朱圈。參考圖中的年月、日期、紅圈及星期位置不得當作資料來源。

## 3. 技術與檔案

以 Node.js 22、ES Modules、npm、sharp、node:test 實作。優先沿用相容的現有工具，提交 package-lock.json。閱讀 render.mjs，沿用可用的日期與座標邏輯，將正式實作與原始範例分開。建議拆分如下。

- src/calendar.mjs 負責時區、驗證、月曆資料及季節。
- src/geometry.mjs 負責座標插值、文字旋轉和大小限制。
- src/theme.mjs 集中色票、字型、線寬、間距及各底圖的必要微調。
- src/render.mjs 產生透明 SVG 文字線稿，用 sharp 疊到底圖並無損輸出 PNG。不要把背景嵌入巨大的 SVG 再交給 README。
- src/cli.mjs 負責參數、錯誤訊息、檔案寫入。以模組路徑定位素材，支援含空白或中文的 Windows 路徑。
- tests/、docs/、.github/workflows/calendar.yml、README.md、.gitignore。dist/、preview/、node_modules/ 和暫存檔不提交至主分支。
- 字體以粗體古典襯線為主，優先採用可再散布的 Liberation Serif Bold 或同類字型。將合法字檔及授權留在專案，渲染時用本機字型轉向量路徑，例如 opentype.js，依實際字框置中。避免 Windows 與 Linux 字型回退造成跑版。無法取得字檔時請說明替代方案及跨平台限制。

## 4. 日期和構圖

預設使用 Intl.DateTimeFormat 的 Asia/Taipei 和 formatToParts 取出同一瞬間的年月日。命令列 --date YYYY-MM-DD 代表台灣當地日曆日，嚴格驗證後直接使用。月份運算採 UTC 或純日曆演算法，禁止依賴主機當地時區。日期無效、參數未知、資源缺失皆回傳非零退出碼，保留舊成品。

春 03–05、夏 06–08、秋 09–11、冬 12、01、02。月份標題為英文大寫加西元年，例如 DECEMBER 2026。星期固定 S M T W T F S，星期日是第一欄。首日偏移取當月 1 日星期，日期 d 的索引為 offset + d - 1。欄位為索引除以 7 的餘數，週列取整除。週數為 ceil((offset + daysInMonth) / 7)，可為 4、5、6；另加一列星期。不顯示上月及下月數字。週末標題和日期用朱紅。當日數字照常，外加一個手繪橢圓圈。

### 紙面透視

以 2172 × 724 原尺寸排版。四點順序 A 左上、B 右上、C 右下、D 左下。每個版本讀自己的座標，不能套同一組常數。

    P(u,v) = (1-v) × ((1-u)A + uB) + v × ((1-u)D + uC)

- gridQuad 用於表格。八條直線取 u = i/7，橫線取 v = j/(週數+1)，都要含外框。格心用欄列索引加 0.5 後正規化。星期列索引 0，日期從第 1 列開始。
- 月份範圍用 calendarQuad 上兩點和 gridQuad 上兩點圍出。沿紙面水平軸置中。以 P(1,v) 減 P(0,v) 的 atan2 計算各列角度，文字、紅圈均跟隨紙張。避免對疊層重複套用透視。
- 月份字級從 54 px、星期 35 px、日期 40 px 開始。依實際字框和可用區縮小，特別檢查 SEPTEMBER、兩位數和六週月份。月份留左右至少 5% 空間，不能壓到海浪或上框線。
- 墨藍 #132F3A、週末朱紅 #AE3821、圈選 #C44323。格線用墨藍 1.6 px，透明度約 0.81。保留底圖和紙紋，格子不填色。紅圈以兩道略錯開、粗細不同的曲線模擬筆觸，外半徑連同線寬不得超過半格，別遮住數字。禁止每次執行隨機變形。
- 如果原始座標偏移，依各張實際輸出微調，記在 theme 或獨立校正檔。不得改寫素材。可額外產生 debug 圖標出四角、格心和文字框，禁止將輔助線放進正式版。

## 5. 本機操作與驗收

提供能在 PowerShell 與 Linux 直接執行的 scripts，實際跑完以下命令。不要要求使用者自己完成第一次測試。

    npm ci
    npm test
    npm run build
    npm run build -- --date 2026-12-22
    npm run preview

build 預設輸出 dist/calendar-day.png 和 dist/calendar-night.png。先在暫存位置完成兩份並驗證，再一起更新。preview 另外產生 2026 年 4、7、10、12 月 22 日各兩張，以及一張日左夜右、四季由上到下的比較圖。另做原圖與實作版的曆紙放大對照。preview 不能覆蓋 dist。驗收後重新執行不帶日期的 build，確保交付的是今天。

測試至少包含以下案例。

| 輸入 | 預期 |
| --- | --- |
| 2026-12-22 | 冬季，週二，第三欄，第四個日期列 |
| 2026-02-01 | 週日起始，28 天，剛好四週 |
| 2026-08-31 | 六週，最後一天在週一 |
| 2028-02-29 | 閏年，29 日存在 |
| 2026-02-29、2026-04-31 | 拒絕輸出 |
| 2026-12-31T15:59:59Z 與一秒後 | 台北從 12 月 31 日切到隔年 1 月 1 日 |

遍歷完整年度確認每一天出現一次、今日只圈一次、季節邊界正確。驗證八張輸出能解碼、尺寸一致、曆紙以外像素維持原樣，同一環境同一日期重跑結果相同。實際打開成品，比對原尺寸、約 850 px README 寬度和 390 px 手機寬度。檢查數字是否切邊、透視、紅圈與背景。手機保留完整橫幅，可點擊放大。記錄實際觀察，沒看過的狀態不得宣稱通過。

## 6. 自動更新與部署

建立 GitHub Actions workflow，手動 workflow_dispatch、預設分支相關程式或素材更新，以及每日 UTC 16:07 排程，即台北次日 00:07。補一次 UTC 18:17 重試。每次用執行時的台北日期。排程有延遲可能，README 寫清楚。用 concurrency 避免同時發佈。手動測試指定日期只上傳預覽 artifact，不能取代正式日期。

- 安裝鎖定依賴，跑測試，產生今日兩張圖，驗證後才發布。測試工作僅 contents: read，發布工作僅授權必要的 contents: write。使用內建 GITHUB_TOKEN，無須個人 PAT。外部 PR 不可寫入。
- 預設發布到同一倉庫 output 分支的 dist/。支援分支首次建立和後續更新。若 output 已存在，只更新兩張目標圖片，保留其他檔案。禁止對主分支推送、強推或改寫既有歷史。兩張都沒變就跳過 commit。兩張一起提交。失敗保留上一份有效成品。清楚說明長期累積 PNG 的儲存成本。
- workflow 使用相容且受維護的官方 Actions 版本，確認 YAML、權限、分支觸發及防循環設定。若沒有遠端執行權限，以本機測試和靜態檢查完成，列明尚未經 GitHub 執行驗證。
- 專案 README 用繁中寫出安裝、時區、素材對應、調整座標、預覽、首次發布、手動重跑、排程延遲、GitHub 快取及常見故障。不要把個人插畫自動套用開源授權。

## 7. 個人 README 嵌入

產生 docs/profile-snippet.html，並將下列片段放進專案 README 方便複製。確認預設的 owner、repo 與 output 路徑一致。若已確認實際遠端名稱不同，統一替換。目標倉庫及圖片須能公開讀取。插入位置在既有 minato-assets/works.svg 正前方。無須另外加 Markdown 標題。

~~~html
<a href="https://github.com/MikeYC-Wang/MinatoDays">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-night.png">
    <img width="100%" src="https://raw.githubusercontent.com/MikeYC-Wang/MinatoDays/output/dist/calendar-day.png" alt="MinatoDays｜基隆港四季桌曆">
  </picture>
</a>
~~~

若點擊預設導向專案，請在專案 README 頂部提供日景、夜景原尺寸連結，方便手機查看。

## 8. 完工回報

請直接交付本機可執行成果，附主要檔案路徑、八張圖的比較預覽、測試結果、兩張正式 PNG 大小與可複製的嵌入片段。列出你實際修過的視覺差異，以及尚未驗證的遠端步驟。不要將模擬執行描述成已部署。
