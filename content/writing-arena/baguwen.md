---
title: 八股文生產器
description: 把一句大白話膨脹成最空洞的官腔，再看看少了哪些資訊。
layout: game
weight: 2
game_id: baguwen
# kind 是 Hugo 的保留欄位（決定 page kind），front matter 不能用這個名字。
# RULES 第 2 節講的 kind 是 JS 註冊時帶的那個，兩者不同層，這裡改叫 game_kind。
game_kind: write
pack:
  - tw-headline
  - tw-official
# live: false ＝ 入口頁不列、不往 Supabase 寫分數，但網址仍然打得開。
# 261225 r7 補到 36 題、詞庫用真實公文校過；要不要上線等主持人決定。
# 這取代了舊版把 <script src="js/game-baguwen.js"> 整行註解掉的臨時處置 ——
# 那個做法連網址都打不開，而且首頁上看不出輪播還會撞進來。
live: false
icon: 📋
tagline: 把一句大白話膨脹成最空洞的官腔
---
