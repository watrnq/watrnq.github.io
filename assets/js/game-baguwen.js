/* ===================== 遊戲二：八股文生產器 ===================== */
/* 命名沿革：大平台（r1）→ 大師（r2，但程式的 name 沒跟著改）→ 生產器（261224 統一）。
   「生產器」對應英文別名 Officialese Factory，兩邊語感一致，所以 README 不用改。
   id 一律保留 "baguwen" —— 那是統計資料的鍵，改了等於資料歸零。 */
/* 261225 r7：詞庫與題庫搬到 pack-tw-official.js（RULES 第 2 節：詞庫題庫一律放 pack）。
   g2-us 要做的時候換一個 pack 就好，不必動這支。 */
(function(){
const PK=window.PACKS["tw-official"], L2=PK.lex, SAY2=PK.say, NUMS=PK.NUMS;
function score2(raw,q){
 const t=raw.trim(), len=CH(t), olen=CH(q.b);
 const bz=hits(t,L2.buzz), gu=hits(t,L2.guan), lk=hits(t,L2.link), rl=hits(t,L2.real);
 const digit=/\d/.test(t), four=FOUR(t);
 const dun=(t.match(/、/g)||[]).length, com=(t.match(/[，,]/g)||[]).length;
 const ratio=olen?len/olen:1;

 const waffle=clamp(bz.length*5,0,25);
 const officialese=clamp(gu.length*4,0,20);
 let hollow=20; if(digit)hollow-=8; hollow-=Math.min(rl.length*3,9); if(len<olen)hollow-=4;
 hollow=clamp(hollow,0,20);
 let paral=Math.min(four*2,9)+Math.min(dun*2,4)+(lk.length?4:0)+(com>=2?3:0);
 paral=clamp(paral,0,20);
 const bloat=ratio>=3?15:ratio>=2.2?12:ratio>=1.6?8:ratio>=1.2?4:1;

 const good=[],bad=[];
 bz.slice(0,3).forEach(w=>good.push("廢話・"+w));
 gu.slice(0,3).forEach(w=>good.push("官腔・"+w));
 if(four>=3)good.push("四字詞・"+four+" 組");
 if(lk.length)good.push("關聯詞・"+lk[0]);
 if(ratio>=2)good.push("膨脹・"+ratio.toFixed(1)+" 倍");
 if(digit)bad.push("出現了數字，太誠實了");
 rl.slice(0,2).forEach(w=>bad.push("講到具體的「"+w+"」，扣分"));
 if(len<olen*1.2)bad.push("幾乎沒有膨脹，這樣沒有誠意");
 if(!bz.length)bad.push("一個廢話詞都沒有");
 if(!gu.length)bad.push("完全沒有官腔");
 if(repeated(t))bad.push("同一個詞重複，太明顯了");

 const total=clamp(Math.round(waffle+officialese+hollow+paral+bloat),0,100);

 /* 手法拆解：公文語言是怎麼把資訊弄不見的 */
 const tricks=[];
 if(/進行|予以|做出|實施|展開/.test(t)||bz.some(w=>/化$|性$|度$/.test(w)))
   tricks.push({n:"名詞化",e:"把動作變成名詞 ——「改了按鈕」變成「進行視覺呈現的整體優化」。動作一旦變名詞，做事的人就消失了。",lv:"hard"});
 if(!/我們|我|團隊成員|某某/.test(t)||/經|已|將進行|獲得|受到/.test(t))
   tricks.push({n:"去責任化",e:"沒有主詞，就沒有人需要負責。「伺服器當機」變成「系統服務之非預期中斷」，沒有人做錯任何事。",lv:"hard"});
 if(!digit&&NUMS(q.b)>0)
   tricks.push({n:"數字蒸發",e:"原句有可查證的數字，你的版本沒有。把「降到 22 件」寫成「呈現向好之態勢」，就沒有人能追問。",lv:"hard"});
 if(four>=3||dun>=2)
   tricks.push({n:"排比堆疊",e:"「全方位、多維度、深層次」三連聽起來很有分量，但資訊量和只講一個詞完全一樣。",lv:"soft"});
 if(/優化|調整|收斂|精簡|動態|健康化|向好/.test(t))
   tricks.push({n:"正向包裝",e:"壞事換個詞就不壞了：裁員叫「人力結構階段性調整」，放棄叫「階段性收斂」，延期叫「期程滾動式調整」。",lv:"hard"});
 if(/高度重視|正確指引|在.{0,8}下|各方|共同努力/.test(t))
   tricks.push({n:"權威前綴",e:"先把功勞掛給上級或「各界」，後面寫什麼都安全了。",lv:"soft"});
 if(digit)tricks.push({n:"保留了數字",e:"你留下了可查證的數字，讀者還能判斷真假。在這個遊戲裡會扣分，在真實世界這是好事。",lv:"good"});
 if(rl.length)tricks.push({n:"保留了具體對象",e:"還看得出來在講什麼東西。這是資訊，不是裝飾。",lv:"good"});

 const vf2=clamp((digit?22:0)+Math.min(rl.length*6,18),0,40);
 const rd=clamp(30-Math.round(waffle/25*30),0,30);
 const ow=clamp(30-Math.round(officialese/20*20)-(/我們|我|本團隊|本公司同仁/.test(t)?0:10),0,30);
 const hon=clamp(vf2+rd+ow,0,100);
 const hGrade=hon>=80?["A","一看就懂，資訊完整"]:hon>=60?["B","還讀得出在講什麼"]:hon>=40?["C","要讀兩遍才抓得到"]:hon>=20?["D","讀完不知道發生了什麼事"]:["E","完全沒有傳遞任何資訊"];

 const tips=[];
 if(!bz.length||waffle<12)tips.push("廢話密度不夠。塞「精進」「量能」「韌性」「滾動式檢討」「跨域整合」這類詞，一句至少三個。");
 if(officialese<10)tips.push("官腔不足。開頭加「在高層指導下」，中間放「業已」「爰」「俾利」，結尾用「奠定良好基礎」。");
 if(hollow<12)tips.push("太具體了。把數字、人名、物品全部換成「相關」「若干」「階段性」—— 讀者不該知道發生了什麼。");
 if(paral<12)tips.push("排比太少。改成「全方位、多面向、系統性」這種三連，再搭「既…又…」的句式。");
 if(bloat<10)tips.push(`原句 ${olen} 字，你只寫了 ${len} 字。目標是三倍以上 —— 同一件事換三種說法講完。`);
 if(!tips.length)tips.push("廢話濃度已達業界頂標，實習生已經放棄理解了。恭喜 —— 順帶一提，你剛才寫的東西，真的有人每天在發。");

 return {total,appeal:total,truth:hon,good,bad,tips,tricks,hon,hGrade,honName:"資訊含量",appealName:"八股力",
  tparts:[["保留的事實",vf2,40,"linear-gradient(90deg,#5ee08a,#22e0d6)"],["看得懂",rd,30,"linear-gradient(90deg,#22e0d6,#8b7bff)"],
          ["講得出是誰做的",ow,30,"linear-gradient(90deg,#8b7bff,#5ee08a)"]],
  parts:[["廢話密度",waffle,25,"linear-gradient(90deg,#8b7bff,#ff2d78)"],["官腔指數",officialese,20,"linear-gradient(90deg,#22e0d6,#8b7bff)"],
         ["空洞度",hollow,20,"linear-gradient(90deg,#ffc54d,#ff7a3d)"],["對仗排比",paral,20,"linear-gradient(90deg,#5ee08a,#22e0d6)"],
         ["膨脹倍率",bloat,15,"linear-gradient(90deg,#ff2d78,#ffc54d)"]],
  judges:[["💼","甲方爸爸","看不懂才願意付錢",clamp(Math.round(waffle/25*5+officialese/20*5),0,10),SAY2.boss],
          ["📊","KPI 之神","只數字數與排比",clamp(Math.round(bloat/15*5+paral/20*5),0,10),SAY2.kpi],
          ["🧃","新來的實習生","越崩潰代表你越成功",clamp(Math.round(hollow/20*10),0,10),SAY2.intern]],
  foot:(a,tr)=>`廢話濃度：<b>${a}%</b>　實習生理解度：<b>${tr}%</b>（純屬娛樂）`};
}

(window.GAMES=window.GAMES||[]).push(
{id:"baguwen",kind:"write",icon:"📋",name:"八股文生產器",tag:"把一句大白話膨脹成最空洞的官腔",fresh:false,
 /* 261224 r6（編號 5 定案）：這款的真實性軸是**反的** —— 它獎勵膨脹，
    所以參考範例 p（八股滿分版）的真實性低於對照組 k（人話版）。
    在這個欄位出現之前，校準腳本假設 p 的真實性該比較高，於是對這款報出
    「落差 <15 ＝ 14/14」這個完全沒有意義的數字（RULES 第 23 節 q）。 */
 truthDir:"p-low",
 parLabel:"八 股 滿 分 版",altLabel:"人 話 版（對照組）",
 goal:"目標跟上一款完全相反：具體會扣分，數字會扣分，講人話會扣分。廢話越多、字數越長、越沒人看得懂，分數越高。",
 ask:"把左邊那句話，寫成一段沒人看得懂的版本…",aura:["rgba(139,123,255,.22)","rgba(255,197,77,.12)"],
 score:score2,
 quads:{both:["神人","又八股又看得懂，理論上不可能"],appeal:["集團總裁特助","完美的廢話，沒有人知道你在說什麼"],truth:["還會講人話","太實在了，上面會擔心"],none:["兩頭空","既不八股，也沒講清楚"]},
 ranks:[[80,"集團總裁特助",""],[65,"公關部主任",""],[50,"資深專員",""],[35,"週報練習生",""],[0,"太誠實了",""]],
 pack:"tw-official",
 topics:PK.topics}
);
})();
