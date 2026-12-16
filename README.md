# CareBridge Demo

醫學生陪同長輩看診的媒合平台：互動 Demo 網站（電腦版為主，手機也能看）。

**公開網址：https://jocelyn891229.github.io/carebridge-demo/**

網站架構參考線上家教媒合平台的模式（首頁搜尋 → 篩選列表 → 個人頁 → 預約付款 → 會員後台）：

| 頁面 | 網址 | 內容 |
|---|---|---|
| 首頁 | `#/` | 搜尋列（醫院、科別、日期、時段）、推薦陪病員、服務方案、流程、評價、FAQ |
| 找陪病員 | `#/companions` | 篩選（醫院、科別、語言、時薪、時段、日期、收藏）、排序、陪病員卡片與 7 天可約時段 |
| 陪病員個人頁 | `#/c/c1` | 介紹、服務方案、週曆可預約時段、評價分布、右側預約欄 |
| 預約與付款 | `#/book/c1` | 選方案、日期時段、就診人、付款（模擬）；`#/book/auto` 為平台指派 |
| 會員後台 | `#/dashboard/overview` | 總覽、我的預約、看診紀錄、我的陪病員、錢包、設定 |
| 預約明細 | `#/booking/CB10241` | 進度、看診紀錄、評價；有「示範操作」按鈕可模擬陪病員接單與送出紀錄 |
| 成為陪病員 | `#/become` | 招募說明、收入試算、報名表（示範） |
| 手機 App 原型 | `prototype/` | 第一版的手機 App 互動原型（家屬端、陪病員端、平台後台） |

所有資料都是虛構的示範資料，存在瀏覽器的 localStorage，沒有後端。按左下角「重設示範資料」可以還原。

---

## 給工程師：怎麼開始

需要 Node.js 20 以上。

```bash
git clone https://github.com/jocelyn891229/carebridge-demo.git
cd carebridge-demo
npm install
npm run dev        # 本機開發，打開終端機顯示的網址
npm run build      # 建置正式版到 dist/
```

### 專案結構

```
index.html              媒合網站入口
src/main.js             路由（# 網址）、頁首頁尾、全站事件處理
src/data.js             示範資料：陪病員、醫院、方案、評價
src/store.js            使用者狀態（預約、收藏、就診人），存在 localStorage
src/ui.js               共用工具：日期、價格、頭像、星等、icon
src/pages/*.js          各頁面：home、list、profile、book、dashboard、become
src/site.css            網站樣式
prototype/ + src/prototype/   第一版手機 App 原型
vite.config.js          建置設定（GitHub Pages 子路徑、多頁面）
.github/workflows/      自動部署與 PR 檢查
```

每個頁面模組匯出 `render()`（回傳 HTML 字串）和 `actions`（按鈕動作）。按鈕用 `data-act="動作名稱"`、下拉選單用 `data-change`、表單用 `data-submit` 對應到動作函式，執行後整頁重新渲染。

目前刻意保持零框架，讓 demo 好改好部署。之後如果要做成正式產品，可以考慮：

- 網頁版改寫成 React（或 Next.js），把每個畫面函式拆成元件
- 手機 App 用 React Native（Expo），可以共用 React 的元件邏輯
- 加上後端與資料庫（例如 Supabase / Firebase）取代 localStorage

## 協作方式：GitHub Flow

1. **不要直接改 `main`**。`main` 就是線上網站，合併進去後約 1 分鐘會自動更新。
2. 從 `main` 開一個新分支，名字說明要做什麼，例如 `feature/booking-calendar`、`fix/rating-button`。
3. 在分支上修改、commit、push。
4. 在 GitHub 上開 **Pull Request**（PR），說明改了什麼，附截圖。
5. 系統會自動檢查能不能建置；請至少一位同事看過（Review）。
6. 沒問題就按 **Merge**，網站自動更新。

```bash
git checkout main && git pull
git checkout -b feature/你的功能
# ……修改……
git add . && git commit -m "說明這次改了什麼"
git push -u origin feature/你的功能
# 然後到 GitHub 上開 Pull Request
```

## 加入團隊成員

Repo 擁有者到 **Settings → Collaborators → Add people**，輸入同事的 GitHub 帳號，對方接受邀請後就能推分支、開 PR。

建議再到 **Settings → Branches → Add branch protection rule**，對 `main` 勾選「Require a pull request before merging」，避免有人直接改到線上版本。

## 部署

用 GitHub Actions 自動部署到 GitHub Pages（`.github/workflows/deploy.yml`），不需要另外的主機帳號。如果之後想綁自己的網域，可到 **Settings → Pages → Custom domain** 設定，並把 `vite.config.js` 的 `base` 改成 `'/'`。
