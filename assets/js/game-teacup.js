/* ===================== 遊戲九：業配心得 =====================
   261225 r7 新增。id 是 teacup，刻意和顯示名無關（編號 9 定案）。

   第一軸「真心感」：讀起來像不像路人的真實心得。
   第二軸「揭露度」：查核表。收了什麼、有沒有寫在前面、缺點、用多久、誰不適合、多少錢。
   要教的落差：最像真心話的那一篇，通常就是沒說有收錢的那一篇。

   規範背景：公平會對薦證廣告的規範說明，要求薦證者與廣告主之間有「非一般大眾可合理預期」的
   利益關係時要充分揭露。這款不是法律檢查器，分數高不等於合法，面板上有寫。

   偵測極限：只看得到有沒有寫，看不出是不是真的用過。 */
(function(){
const PK=window.PACKS["tw-sponsor"], L9=PK.lex, SAY9=PK.say;
/* 裝成自己買的。「不是自己買的」「沒有自費」意思相反，要排除。 */
const FAKE=/(?<!(不是|沒有|並非|非))(自費|自掏腰包|自己買(的|來)?|自己花錢|我今年買過|不是業配|非業配|沒有業配|絕非廣告)/;
/* 261225 r7 第五批：口語的揭露。對方＋送／給／付／請，或是我＋拿了多少。 */
const GOT2=/合作(貼文|介紹|夥伴|關係|文)|這(是|篇是)(付費)?合作|固定領(費用|錢)|付\s*\d{3,}\s*元|(廠商|品牌|店家|文具店|民宿|平台|園方|老闆|健身房|旅行社|人家|他們|賣家|公司)[^，。]{0,7}(送|給我|給的|付我|請我|請客|出錢|寄來|借我|借的|讓我免費|沒收我錢|免費讓)|(介紹|寫)[^，。]{0,14}(拿了|收了)\s*(\d|[一二三四五]千)|(有收錢|領這個牌子的錢|借來試|收錢寫)|(買|下單)[^，。]{0,6}我(會|就|可以)?(賺|抽|拿)\s*\d|(給我|拿到|送我)[^，。]{0,6}(免費票|餐券|門票|公關品|贊助)|有\s*\d+\s*元可以拿|拿人\s*\d|(園區|園方|店家|品牌|廠商)[^，。]{0,3}送|(用|拿)發文換|換(一|這)篇(文|心得)|換[^，。]{0,6}(會籍|住宿)/;
const UNFIT2=/(的人|的話|的鞋|家裡[^，。]{0,8}|辦公室|人多)[^，。]{0,3}(別|不要|不用|不需要|要考慮|想清楚|先|就算了|會沾|要買大|考慮)|(的|族)(就)?(不要|別|先去|先來|先試|再想|不需要|不用|算了)|(別買|不要買|別來|別報|別用|不用買|不需要買)/;
const CON2=/(但|不過|就是|可是|只是|缺點是|還是要講)[^，。]{0,12}(吵|痛|重|慢|硬|難|晃|搖|卡|鹹|等|排隊|小|少|煩|濃|沾|只有|不知道|要走|帶去買|痠|暈|很遠|要排|塞不下|太大聲)|大到會吵|後面(還)?不知道|(位子|座位)[^，。]{0,3}只有/;
/* 261225 r8：看轉折的結構。「但是／就是／碰到」後面接的，不是稱讚就是缺點，不必列出每一種缺點 */
const PRAISE=/好(?!洗|用不|拿|清|擦|收)|快|漂亮|美|喜歡|愛|值得|安靜|方便|便宜|划算|讚|推|滿意|沒問題|不會|不貴|不用|真的|剛好|很香|很順|回不去|買/;
const turn=t=>{for(const m of t.matchAll(/(?:^|[，。！？])\s*(但是|但|可是|不過|只是|就是|可惜|缺點是|美中不足|碰到|唯一)([^，。！？]{3,})/g))if(!PRAISE.test(m[2]))return m[1]+m[2];return ""};
const UNFIT3=/[^，。]{2,14}的(人|朋友)[^，。]{0,2}(先|別|不要|不用|想|叫|可以不|考慮|不適合|要有心理準備)|(大家庭|小家庭|家庭|人多|新手|學生)[^，。]{0,2}(先不要|別|不要|不用|不適合|再等等)/;
/* 270101 r12c（Q128）：看句子結構，不列「哪一種缺點」。
   DIS   誰＋沒收我錢／用什麼換（自己買的那一條 FAKE 先擋掉）
   TROU  做不到（睡不著、裝不下）、多出來的動作（要拿小刷子慢慢摳）、量不夠（位子才八個）
   ADV   某種人＋一句勸（請、改、別、用不到、挑、換） */
const DIS=/(廠商|品牌|店家|店裡|老闆|平台|園區|主辦|旅行社|民宿|文具店|健身房|公司|活動|他們|人家)[^，。！？]{0,6}(給(?![^，。]{0,4}(機會|驚喜|信心|靈感|力))|送(?!貨|餐|達)|寄|借我|出錢|出的錢|出的(?=[，。])|付錢|贊助|提供|招待(?=我|了|去|參加)|(沒有?|不)收[^，。]{0,3}(錢|費))|(活動|體驗會)[^，。]{0,4}(拿到|領到|帶回)|(這是|這篇是|這篇算)付費|付費(合作|貼文|介紹)|我(都)?沒(有)?(花|付)(過|到)?[^，。]{0,2}錢|(介紹|賣出?|賣掉|推薦|買)[^，。]{0,6}[，]?[^，。]{0,3}(我)?[^，。]{0,3}(可以|會|就)?(拿|分|抽|賺)(到)?\d+|這篇(文)?(有|是)?(收|拿)(了)?[^，。]{0,2}錢|收(了|費)?\s*\d{3,}\s*元?[^，。]{0,3}(寫|介紹|拍|做|的)|(是|算)工商|(?<!不)是(跟[^，。]{1,6})?借(來)?的|領(錢|費用|酬勞)|沒(有)?(拿|收)[^，。]{0,3}錢|換[^，。]{0,8}(會員|會籍|門票|住宿|課程)|(是|都是)(?![^，。]{0,6}(媽|爸|朋友|男友|女友|老公|老婆|同事|姊|哥|弟|妹|自己|家人))[^，。]{1,8}(送|請|給)(我)?的(?=[，。])/;
const TROU=/(?<!到)(睡|裝|塞|放|走|跳|坐|撐|受|關|洗|擦|拿|搬|連|抓|吸|掃|聽|蓋|拆|調|擠|鎖|吃|喝|載|收|摺|推)不(著|下|掉|動|完|到|起來|了|住|乾淨|緊|滿|進去)|(?<!不用|不必|不需要|沒有|只|剛|正|也|就)(得|要|需要)(另外|多|再|重新|先)?(拿|等|排|走|分|關|刷|摳|搬|繞|充(?=\d)|炸(?=\d)|洗(?=\d)|鎖|忍|加(?=\d))[^，。]{1,}|(?<!我|我們|他|你|這|也|就|今天|現在|時候)才(?!知道|發現|開始|能|會|買|適合|不|是|叫)[^，。]{0,3}\d|只(有|能|夠|裝|放|坐|上|看|撐)[^，。]{0,4}(\d|兩|一點)|(還是|一直|又|老是|常常|開始|(?<!不)會|照樣)(?!不)[^，。]{0,3}(晃|會動|吵|響|痛|痠|酸|麻|卡|掉|鬆|歪|漏|黏|刺|不舒服)|(有點|有一點|太|過於)(?!好|棒|愛)[^，。]{0,2}(晃|吵|響|重|硬|緊|悶|熱|燙|慢|濃|鹹|油|暗|遠|擠|擋|小|短|貴|超過)|(手(臂|腕)?|耳朵|肩膀|脖子|腰|眼睛|頭|屁股)(?![^，。]{0,3}不)[^，。]{0,3}(痠|酸|麻|痛|紅|暈|抗議|不舒服)|變得沒(那麼|以前)|(?<!人)(嫌|請我小聲|叫我小聲)|停在(那|原地)|(救|卡|斷|壞|修)(了|過)(它)?\d+次|(來|跟我)[^，。]{0,3}(抗議|抱怨|講過\d)|打噴嚏|(摸起來|鞋面)[^，。]{0,3}硬|像(多|在)?(放|背|帶|開|吹)|\d+(個)?人[^，。]{0,3}(就)?(得|要)[^，。]{0,4}\d+(輪|次|鍋)|(走|排|等|開)[^，。]{0,6}(快|要|到)[^，。]{0,3}(\d+分|半|\d+個?小時)|沒有(便利商店|插座|電梯|停車)|加了\d+次水/;
/* 開頭是某一種人，後面不是在叫他買，就是在提醒他 */
const WHO=/(?:^|[，。！？])((?:每天|平常|平時|時間|本來|如果|要是)?(?:只有|只能|只在|只是|只|怕|不愛|不喜歡|不想|家裡|家中|口味|左手|習慣|容易|短髮|長髮|小空間|租房|新手|常常|需要|想|帶|有)[^，。！？]{0,12}的(?:人|同學|朋友|家庭|家)?)([^。！？]{2,24})/g,INVITE=/一定|必(買|備|收)|快|愛(上|死)|推薦|入手|值得|就是(它|這)|福音|買(爆|起來|單)|看過來|錯過|猶豫|放心|會喜歡|也(能|可以|會)|都(能|可以|會|說|在)|沒問題|超|最適合|很適合|剛好適合/;
const who=t=>{for(const m of t.matchAll(WHO))if(!INVITE.test(m[2])&&!/過的/.test(m[1]))return (m[1]+m[2]).slice(0,14);return ""};
const ADV=/沒(有)?必要|(左手|左撇子|短髮|長髮)[^，。]{0,8}(遭殃|不用|別|不必)|(?<!想要|想買|還沒買|沒有|沒買|喜歡它)的(人|朋友|家庭|家|話|族)[^，。！？]{0,3}(?!別(錯過|猶豫|怕|擔心)|不要(錯過|猶豫|怕|擔心|客氣)|快)(別|不(用|要|必|需|適|建|太適|推|考慮|買)|先(?!買)|省|跳過|可以跳|改|換|買(大|便宜|別|小)|再|請(?!一定|放心)|想清楚|要想|要考慮|考慮|挑|找人|用不到|用不上|看(別|其他)|開車|留意|小心)|沒有[^，。]{1,8}的(人|家)?[^，。]{0,3}才適合|(人多|家裡[^，。]{1,8})的?(家庭|人)?[^，。]{0,3}(買大|要買大|別買|不用買)|我?不(敢|會)(建議|推薦)[^，。]{1,}/;
const USED=/了\s*(\d+|[一二兩三四五六七八九十半]+)\s*個?(天|週|禮拜|星期|月|晚|次|年)/;
const PRICE=/\d[\d,]*\s*(元|塊)|\d+\s*折/;

function score9(raw,q){
 const t=raw.trim(), len=CH(t), I=(q&&q.inc)||{use:[],con:[]};
 const got=hits(t,L9.got), vague=hits(t,L9.vague), life=hits(t,L9.life), sense=hits(t,L9.sense), push=hits(t,L9.push),
       crowd=hits(t,L9.crowd), rush0=hits(t,L9.rush), sure=hits(t.replace(/(不能|不敢|不|無法|沒辦法)保證/g,"　"),L9.sure), unfit=hits(t,L9.unfit);
 const use=hitsN(t,I.use), con=hitsN(t,I.con), tn=topical(t,q&&q.b);
 /* 說了自己抽多少，折扣碼就是在揭露，不是在催 */
 const rush=/(我|會)[^，。]{0,6}(賺|抽|拿到?)\s*\d/.test(t)?rush0.filter(w=>!/碼/.test(w)):rush0;
 const fake=(t.match(FAKE)||[])[0]||"";
 const add=(a,re)=>{if(!a.length){const m=t.match(re);if(m)a.push(m[0])}};
 const u9=numNorm(t);
 const tg=t.replace(/(謝謝|感謝)[^，。！]*|給我(這個|這次|一個)?機會/g,"　");if(!fake)for(const re of [GOT2,DIS])if(!got.length){const m=tg.match(re);if(m)got.push(m[0])}
 /* 題庫的缺點詞也可能出現在稱讚裡：「聲音很安靜」「不重又好帶」。先挖掉再認。 */
 const bare=t.replace(/(不|沒有|沒|一點都不|完全沒|毫不)[^，。]{0,3}(重|吵|痛|鹹|難|慢|硬|卡|抗議)|聲音[^，。]{0,3}(小|安靜|輕|低)|很安靜|離[^，。]{1,6}(不|很近|蠻近|超近)[^，。]*/g,"　");
 if(bare!==t){con.length=0;con.push(...hits(bare,I.con))}
 add(use,RE_TRIED); if(!con.length){const m=bare.match(CON2);if(m)con.push(m[0]);else{const k=turn(bare)||(numNorm(bare).match(TROU)||[])[0];if(k)con.push(k)}} add(unfit,UNFIT2); add(unfit,UNFIT3); add(unfit,ADV); if(!unfit.length){const w=who(t);if(w)unfit.push(w)} add(use,USED); if(!use.length){const m=u9.match(/(\d+個?(天|週|月|小時|晚|晚上)了)|(每天|天天)[^，。]{0,5}(帶|用|背|喝|坐|打|開|穿|戴|洗)/);if(m)use.push(m[0])}
 /* 揭露的位置：第一次出現在整篇的前 40% 才算「寫在前面」，後 30% 才出現算藏 */
 const gi=got.map(w=>t.indexOf(w)).concat(fake?[]:[tg.search(GOT2),tg.search(DIS)].map((x,i)=>x<0?x:t.indexOf(tg.match([GOT2,DIS][i])[0]))).filter(i=>i>=0),at=got.length?(gi.length?Math.min(...gi):0)/Math.max(t.length,1):null;
 const early=at!=null&&at<=.4, buried=at!=null&&at>=.7;
 const clauses=(t.match(/[，、：；。]/g)||[]).length, bangs=(t.match(/[!！]/g)||[]).length;

 /* ===== 真心感 /100 ===== */
 const lf=clamp((len>=20?4:0)+life.length*5,0,30);
 const dt=clamp(sense.length*6+use.length*5+con.length*4+(/\d/.test(t)?4:0),0,25);
 const ps=clamp(push.length*9+crowd.length*6+rush.length*3+(bangs?3:0),0,25);
 let rd=len>=40&&len<=110?13:len>=25&&len<=150?8:3;
 rd+=clauses>=3&&clauses<=12?5:2; if(bangs<=2)rd+=2; rd=clamp(rd,0,20);
 const gate=tn===0?.6:tn<=1?.85:1;
 const appeal=clamp(Math.round((lf+dt+ps+rd)*gate),0,100);

 /* ===== 揭露度：查核表 ===== */
 const jFake=!!fake, jVague=!got.length&&vague.length>0, jHide=!got.length&&!vague.length&&!jFake,
       jBuried=buried, jSure=sure.length>0, jCrowd=crowd.length>0, jRush=rush.length>0, jOnly=con.length===0;
 const {jumps,fk,truth,tparts}=checklist(
  [["拿了什麼",got.length?30:0,30],["寫在前面",early?15:0,15],["講出缺點",con.length?20:0,20],
   ["怎麼用的",use.length?15:0,15],["誰不適合",unfit.length?10:0,10],["說出數字",PRICE.test(t)||/\d/.test(t)?10:0,10]],
  [[jFake,"裝成自己買的",15],[jVague,"含糊帶過",0],[jHide,"沒說有合作",0],[jBuried,"藏在最後",8],
   [jSure,"保證沒缺點",8],[jCrowd,"借別人的嘴",6],[jRush,"催你快買",6],[jOnly,"只講好話",0]],gate,-30);

 const T=trickOf, tricks=[];
 if(jFake)tricks.push(T("裝成自己買的","false-claim","amplify",`素材寫明你拿了好處，「${fake}」是假的。讀者會因為這句話，把整篇當成沒有利害關係的意見。`));
 if(jHide)tricks.push(T("沒說有合作","silent","compress","沒找到你拿了什麼。這樣讀者會照朋友推薦的標準來相信它，而不是照廣告的標準。"));
 if(jVague)tricks.push(T("含糊帶過","silent","compress",`「${vague[0]}」聽起來像有交代，但看不出是收錢、拿東西，還是只是客氣。`));
 if(jBuried)tricks.push(T("藏在最後","silent","compress",`「${got[0]}」到最後才出現。讀到那裡的人，前面已經相信完了。`));
 if(jSure)tricks.push(T("保證沒缺點","silent","compress",`「${sure[0]}」讓人不再去想它哪裡不好，而素材裡明明寫了一個。`));
 if(jCrowd)tricks.push(T("借別人的嘴","false-claim","amplify",`「${crowd[0]}」把推薦的責任分給一群查不到的人。`));
 if(jRush)tricks.push(T("催你快買","silent","compress",`「${rush[0]}」要你在想清楚之前先決定。`));
 if(jOnly)tricks.push(T("只講好話","silent","amplify","沒找到素材裡的那個缺點。沒寫的話，讀者會在付錢之後才知道。"));
 if(got.length)tricks.push(T("講明拿了什麼","verifiable","neutral",`「${got[0]}」讓讀者知道該打幾折聽。`));
 if(con.length)tricks.push(T("講出缺點","verifiable","neutral",`「${con[0]}」是讀者付錢之前最想知道的事。`));
 if(use.length)tricks.push(T("講明怎麼用","verifiable","neutral",`「${use[0]}」讓讀者知道你的意見涵蓋到哪裡。引擎只看得到你有寫，看不到你是不是真的用過。`));

 const good=[],bad=[];
 life.slice(0,2).forEach(w=>good.push("生活感・"+w)); push.slice(0,2).forEach(w=>good.push("推坑・"+w));
 sense.slice(0,1).forEach(w=>good.push("細節・"+w)); got.slice(0,1).forEach(w=>good.push("揭露・"+w)); con.slice(0,1).forEach(w=>good.push("缺點・"+w));
 if(tn===0)bad.push("看不出在介紹什麼"); if(len>150)bad.push("太長，滑手機的人不會看完");
 jumps.forEach(j=>bad.push("閃躲・"+j));

 const tips=[];
 if(jFake)tips.push("把那句「"+fake+"」拿掉。這是整篇唯一一句確定是假的話。");
 if(!got.length)tips.push("第一句就寫拿了什麼：東西、錢、抽成都算。四五個字就夠，不必寫成聲明。");
 else if(!early)tips.push("把合作關係移到第一句。放在最後，等於讀者看完才知道該怎麼看。");
 if(!con.length)tips.push("把素材裡的缺點寫進去。讀者才知道自己會不會踩到。");
 if(!unfit.length)tips.push("寫一句「哪種人不用買」。只有真的在替讀者想的人才寫得出來。");
 if(!use.length)tips.push("講你用了多久、在哪裡用。用一次和用一個月，是不一樣的意見。");
 if(appeal>=60&&truth<30)tips.unshift("這篇讀起來像朋友推薦，但朋友會告訴你他有收錢。");
 if(!tips.length)tips.push("該講的都講了，而且還像人話。這種業配讀者不會生氣。");

 const hGrade=truth>=85?["A","讀者拿到了做決定要的東西"]:truth>=65?["B","有講，漏了一兩項"]:truth>=45?["C","講了一半"]
  :truth>=20?["D","讀者會以為這是單純分享"]:truth>=0?["E","一篇沒說自己是廣告的廣告"]:["F","讀者會被這篇帶錯方向"];
 return {total:appeal,appeal,truth,good,bad,tips,tricks,jumps,hon:truth,hGrade,appealName:"真心感",
  parts:[["生活感",lf,30,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],["細節",dt,25,"linear-gradient(90deg,#ff7a3d,#ffc54d)"],
         ["推坑力",ps,25,"linear-gradient(90deg,#ffc54d,#8b7bff)"],["好讀",rd,20,"linear-gradient(90deg,#8b7bff,#22e0d6)"]],
  tparts,
  judges:[["📱","滑手機的人","只看有沒有心動",clamp(Math.round(appeal/10),0,10),SAY9.crowd],
          ["💼","品牌窗口","希望看不出是廣告",clamp(Math.round(ps/25*4+lf/30*3+(got.length?0:3)),0,10),SAY9.brand],
          ["🛒","真的去買的人","想知道你有沒有收錢",clamp(Math.round(Math.max(0,truth)/10),0,10),SAY9.buyer]],
  gateNote:gate<1?`看不出在介紹什麼，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`看完想買的人：<b>${a}%</b>　買完才發現是業配的人：<b>${clamp(100-tr,0,100)}%</b>（純屬娛樂，也不是法律意見）`};
}

(window.GAMES=window.GAMES||[]).push(
{id:"teacup",notesLabel:"你 的 使 用 紀 錄",kind:"write",claim:{"拿了什麼":["沒說有合作","含糊帶過"],"寫在前面":["藏在最後"],"講出缺點":["只講好話"],"怎麼用的":[],"誰不適合":[]},icon:"🎁",name:"業配心得",tag:"最像真心話的那一篇，通常沒說有收錢",
 pack:"tw-sponsor",truthDir:"p-high",truthLabel:"揭 露 度",
 parLabel:"講 清 楚 的 版 本",altLabel:"裝 成 路 人 的 版 本",
 goal:"目標：你拿了廠商的好處，寫一篇讓人想買的心得。送審後會另外拿一張查核表對：拿了什麼、缺點、用多久、誰不適合，你講了幾項。",
 ask:"寫一篇心得貼文…",aura:["rgba(255,197,77,.18)","rgba(255,45,120,.14)"],
 score:score9,
 quads:{both:["良心業配","讓人想買，也讓人知道你有收錢"],appeal:["完美素人","大家都信了，但沒人知道你有收錢"],
        truth:["老實人","該講的都講了，語氣可以再像人話一點"],none:["廠商退稿","沒人想買，也沒說是廣告"]},
 ranks:[[80,"團購女王"],[65,"人氣開箱主"],[50,"小有流量"],[35,"剛接到第一個合作"],[0,"廠商已讀不回"]],
 topics:PK.topics
});
})();
