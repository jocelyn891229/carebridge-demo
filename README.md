# CareBridge Demo

醫學生陪同長輩看診的媒合平台：互動原型網站。

**公開網址：https://jocelyn891229.github.io/carebridge-demo/**

網站分成三個視角，左側可以切換：

- **用戶端（家屬）**：選服務、填就診資訊、付款（模擬）、看看診紀錄、評價與申訴
- **陪病員端（學生）**：接單大廳搶單、陪診進度、寫看診紀錄、培訓測驗、收入
- **平台後台**：GMV 與抽成、訂單、陪病員審核、評價與申訴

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
index.html              頁面外框、字型
src/main.js             全部畫面與互動邏輯（原生 JS，無框架）
src/style.css           樣式、深色模式
vite.config.js          建置設定（GitHub Pages 的子路徑 base）
.github/workflows/      自動部署與 PR 檢查
```

`src/main.js` 的結構：上面是常數與示範資料 `seed()`，接著依序是家屬端、陪病員端、平台後台的畫面函式（各自回傳 HTML 字串），最後是 `A` 物件裡的所有按鈕動作。按鈕用 `data-act="動作名稱"` 對應到 `A` 裡的函式。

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
