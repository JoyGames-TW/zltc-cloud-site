# 湛盧科技官網

湛盧科技有限公司（Zhan-Lu Technology Co., Ltd.）的官網，網址 https://zltc-cloud.net 。純 HTML／CSS，沒有建置步驟，直接由 GitHub Pages 從 `main` 分支發佈。

## 頁面

| 檔案 | 內容 |
|---|---|
| `index.html` | 首頁 |
| `pathology.html` | 病理系統 |
| `monitoring.html` | 病房生理監視數據平台 |
| `dental-booking.html` | AI 預約客服系統 |
| `development.html` | 客製開發（院內系統、報表、App、接手舊系統） |
| `cases/*.html` | 六個案例，各一頁，由各產品頁的「相關案例」連入 |
| `about.html` | 關於、合作方式、公司資料 |
| `contact.html` | 聯絡表單（Formspree `xnjjnbvk`） |
| `privacy-policy.html`、`terms.html` | 隱私政策、服務條款 |
| `404.html` | 找不到頁面（GitHub Pages 會自動使用） |
| `solutions.html`、`products.html`、`resources.html`、`case-studies.html`、`cases/index.html` | 舊網址的轉址頁，保留讓舊連結不失效 |
| `bubble-fusion/privacy/` | App 隱私權政策頁（應用程式商店上架用）。**不要移動或改名** |

## 修改共用區塊

每一頁的頁首導覽、頁尾、結尾的聯絡區塊都是直接寫在 HTML 裡。要改導覽或頁尾，請把上表所有頁面（不含轉址頁與 `bubble-fusion`）都改到。`cases/` 底下的頁面路徑前面多一層 `../`，`404.html` 用的是 `/` 開頭的絕對路徑。

新增頁面時，複製一頁結構相近的頁面來改，並把網址加進 `sitemap.xml`。

## 設計

- 樣式全部在 `assets/css/style.css`，色彩與字體定義在檔案開頭的 `:root`。
- 色彩依 VI 色票：深藍 `#002C70`、天藍 `#31B9E4`、墨黑 `#231815`、灰 `#CDCECE`、薄荷 `#84CCCC`。天藍不用於文字。
- 字體：標題思源宋體（Noto Serif TC）、內文思源黑體（Noto Sans TC）、標籤與數字 IBM Plex Mono，由 Google Fonts 載入。
- 版面以「左側標籤、右側內容」為主，用細線分隔，不用卡片陰影與漸層。動畫只有滑鼠移入等互動回饋。
- 動態效果：閱讀進度條、頁首捲動後縮小、標題與圖片進場、分隔線由左畫出、首頁數字與業務分頁輪播、病理站別互動、客製開發時間軸、圖片放大、複製信箱。介面圖內的脈動與數值跳動寫在 SVG 檔裡。使用者開啟「減少動態效果」時全部停用；沒有 JS 時內容照樣完整顯示。
- `assets/js/main.js` 負責上述互動，以及手機選單、頁尾年份與聯絡表單送出。
- 分頁類元件（首頁業務、病理站別、生理監視畫面）用 `data-tabs` 標記，ARIA 屬性與鍵盤左右鍵切換都已處理；新增時照現有 HTML 結構複製即可。

圖片規則見 `assets/img/README.md`。

## 文案規則

1. 每一句話都要是真的，而且能被客戶追問。沒有的東西不寫：沒有數字就不寫百分比，沒有的功能不寫「即將推出」。
2. 用具體的名詞取代形容詞，例如寫「HL7 v2、FHIR」，不寫「完善的整合能力」。
3. 不用這些詞：全方位、量身打造、無後顧之憂、賦能、一站式、數位轉型夥伴、「不只是……更是……」、確保、提升、專業、卓越、解決方案。
4. 標題直接寫主題，不用「前半句，後半句」的句型。少用「我們」「您」，以系統、病理科、院方等明確主詞寫。
   同一項服務只用一個名稱：病理系統、病房生理監視數據平台、AI 預約客服系統、客製開發。
5. 揭露範圍：
   - 合作醫院可以列名稱，不放 Logo；案例一律不公開院所名稱，也不寫地區、年份與成效數字。
   - 不寫導入時程與價格。
   - 生理監視數據平台的定位是「資料彙整與管理」，避免「警示」「臨床決策」這類說法。

## 本機預覽

```bash
python -m http.server 8765
```

然後打開 http://localhost:8765 。在 Claude 桌面版可以直接用 `.claude/launch.json` 裡的 `site` 設定開預覽。

## 部署

推送到 `main` 後，GitHub Pages 會自動更新。自訂網域設定在 `CNAME`。
