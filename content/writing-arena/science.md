---
title: 英國科學家的研究
description: 給你一份研究，把它寫成新聞標題。送審後逐項比對你有沒有講出研究沒說的話。
layout: game
weight: 3
# game_id 是統計資料的鍵，取了就不要改（RULES 第 2 節）。
game_id: science
game_kind: write
# 261225 r6：這一頁載兩個 pack。
# tw-headline 給詞庫（吸引力那一軸和 g1 同一套手法總表），
# tw-science 給題庫與這個文類特有的偵測詞。順序不能反，後面的會讀前面的。
pack:
  - tw-headline
  - tw-science
# 第一版，題庫 16 題、尚未對照真實語料校準，所以先不上線：
# 入口頁不列、不寫 Supabase、不給索引，但網址打得開（RULES 第 2 節的 live 欄位）。
live: false
icon: 🔬
tagline: 把一份研究寫成新聞標題，看看你多講了什麼
fresh: true
---
