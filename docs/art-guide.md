# MinatoDays ｜ 基隆港桌曆

八組插畫均為 2172 × 724 的靜態 PNG。背景與預覽使用相同檔名，方便切換比對。柴犬與港景已合成在圖中。

- `backgrounds/` 放正式底圖，曆紙保留海浪和日出，月份、格線與日期由程式畫上。
- `references/` 放原始預覽，只用於比對構圖、字體和配色。日期以程式計算為準。
- `layout.json` 以圖片左上角為原點，單位為像素。四點依左上、右上、右下、左下排序。calendarQuad 是含月份的排版區，gridQuad 是含星期的表格區。這些是依原圖估算的排版座標。

## 在 VS Code 終端機試排

進入解壓後的 MinatoDays，使用 Node.js 18 以上版本，無須安裝套件。

```sh
node render.mjs
node render.mjs 2026-12-22 night
```

第一行依台北當日產生 calendar-day.svg，第二行產生指定日期的 calendar-night.svg。重跑會覆寫同一模式的輸出。每次產生時會嵌入背景，可直接以瀏覽器開啟。日曆從週日開始，週末用朱紅，圈選指定日。3–5 月為春季，6–8 月為夏季，9–11 月為秋季，12–2 月為冬季。

放在 GitHub 個人頁 Selected Works 前，將兩份 SVG 放在個人頁 README 同一層。若要每天更新，需另行排程每日重新產生並提交兩份 SVG。

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./calendar-night.svg">
  <img width="100%" src="./calendar-day.svg" alt="MinatoDays 基隆港月曆">
</picture>
```
