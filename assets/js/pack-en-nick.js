/* Locale pack: English × nicknames（261225 r7），給 g2-us 用。
   目前還沒有任何頁面載入它：要等英文版頁面的 front matter 寫 nick: en 才有讀取端。
   上限同樣是 16 個字元，英文字長，所以形容詞壓在 8 個字母以內。 */
window.PACKS=window.PACKS||{};
window.PACKS["en-nick"]={glue:" ",max:16,
 mood:["sleepy","feral","unhinged","lowkey","chaotic","soggy","cosmic","grumpy","caffeine","anxious","smug","cursed",
  "tired","polite","spicy","tiny","dramatic","offline"],
 who:["raccoon","possum","goose","capybara","pigeon","otter","hamster","burrito","waffle","bagel","pickle","toaster",
  "intern","neighbor","cryptid","goblin","moth","frog"],
 solo:["just here to lurk","touching grass","tab hoarder","left on read","sent from my bed","wrong group chat","reply all victim","ok but why"]
  .filter(s=>s.length<=16)};
