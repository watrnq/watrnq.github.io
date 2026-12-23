# 寫作擂台

媒體識讀取向的中文寫作小遊戲。純靜態，無建置步驟，可直接部署到 GitHub Pages。

每款遊戲給一則平凡素材，玩家改寫，規則引擎同時給兩個分數：**吸引力**和**真實性**。浮誇手法確實會讓吸引力變高（現實就是如此），送出後再攤開拆解玩家用了哪些操弄手法、每一招對讀者做了什麼。

目前兩款：

- **標題農場練習室** — 把平凡素材寫成最吸睛的標題
- **八股文大平台** — 把一句大白話膨脹成最空洞的官腔

## 檔案結構

```
index.html              頁面骨架與全部 CSS
config.js               Supabase 設定（唯一需要手動填的檔案）
js/engine.js            共用工具：詞彙比對、題材辨識、懸念句型偵測
js/game-clickbait.js    標題農場練習室：詞庫、評分、評審、48 則題庫
js/game-baguwen.js      八股文大平台：詞庫、評分、評審、14 則題庫
js/app.js               狀態、畫面、統計、排行榜、事件綁定
privacy.html            隱私權政策（AdSense 必要，記得填聯絡信箱）
about.html              說明頁
```

載入順序固定為 `config.js` → `engine.js` → 各遊戲 → `app.js`，寫在 `index.html` 裡。

## 新增一款遊戲

1. 複製 `js/game-baguwen.js` 當範本，改成 `js/game-<id>.js`
2. 檔案結尾用 `(window.GAMES=window.GAMES||[]).push({...})` 註冊
3. 在 `index.html` 的 `app.js` **之前**加一行 `<script src="./js/game-<id>.js"></script>`

遊戲物件需要：

| 欄位 | 說明 |
|---|---|
| `id` | 英數代號，統計資料以此為鍵，取了就不要改 |
| `name` / `tag` / `icon` | 顯示用名稱、一句話說明、emoji |
| `goal` | 開頭那段說明這款在比什麼 |
| `ask` | 輸入框的 placeholder |
| `aura` | 兩個 CSS 顏色，決定背景光暈 |
| `quads` | 四象限稱號：`both` / `appeal` / `truth` / `none` |
| `parLabel` / `altLabel` | 兩則參考範例的標籤 |
| `topics` | 題庫，每則需 `c`(分類) `b`(素材) `f`(題型) `d`(難度1-3) `h`(提示) `p`(範例) `k`(對照範例) |
| `score(text, topic)` | 回傳 `{appeal, truth, parts, tparts, tricks, judges, tips, good, bad, foot}` |

各遊戲題庫末端留有 `WEEKLY-INSERT-<id>` 註解標記，方便每週插入新題。

## 評分設計

總分刻意拆成兩個互不相干的數字。浮誇詞會拉高吸引力、拉低真實性，兩者的落差本身就是教材 —— 玩家堆滿農場用語會拿到高分，然後被告知剛才用了哪五個手法。

「題材辨識度」是閘門而非加分項：看不出在講什麼題材的標題，吸引力會被打折。真實的農場標題一定會講出題材。

## 開啟跨使用者統計（Supabase）

不填設定的話，遊戲會自動退回本機模式，統計只看得到自己的紀錄 —— 功能完全正常。

1. 建立 Supabase 專案，Authentication → Providers 開啟 **Anonymous sign-ins**
2. SQL Editor 執行：

```sql
create table players (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null unique,
  g jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table players enable row level security;

create policy "anyone can read" on players
  for select using (true);

create policy "insert own row" on players
  for insert with check (auth.uid() = uid);

create policy "update own row" on players
  for update using (auth.uid() = uid) with check (auth.uid() = uid);
```

3. 把 Project URL 與 publishable key（`sb_publishable_` 開頭）填進 `config.js`

publishable key 設計上就是公開的，安全性完全靠 RLS。**上面的 policy 一定要跑**，否則任何人都能竄改或清空整張表。驗證：

```sql
select rowsecurity from pg_tables where tablename = 'players';
select policyname, cmd from pg_policies where tablename = 'players';
```

第一個要回 `true`，第二個要列出三條。

免費方案的專案閒置一週會自動暫停，資料還在但服務停擺，要手動到後台復原。連不上時遊戲會自動退回本機模式，不會白屏。

## 接 AdSense

1. 先把內容做厚。最常見的拒絕理由是「低價值內容」，單頁遊戲正中紅心。每款遊戲一個獨立頁面、每個手法一篇說明文，累積到十幾頁再送審。
2. 填好 `privacy.html` 的聯絡信箱
3. 核准後解除 `index.html` 裡 `#adBox` 區塊的註解，換成自己的 `ca-pub-` 與 `data-ad-slot`

廣告位刻意放在頁面最底、所有按鈕下方並留 32px 間距。不要改成黏底浮層或插頁廣告，誤點會被判無效流量，輕則扣款重則停權。

## 部署

GitHub Pages：Settings → Pages → Source 選 `main` 分支 `/ (root)`。

建議綁自有網域，AdSense 對自有網域的通過率明顯高於 `*.github.io` 子網域。
