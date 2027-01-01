/* ===================== 遊戲十三：沒有人做錯 =====================
   261225 r7 新增。id 是 ferry，刻意和顯示名無關（編號 9 定案）。

   第一軸「平順度」：讀起來多冷靜、多像一份沒事的說明。
   （設計稿原本叫「清楚度」，但清楚和歸責幾乎同方向，兩軸會一起動、沒有落差可教，所以改掉。）
   第二軸「歸責度」：句子裡找不找得到人。誰、做了什麼、排在前面、誰受影響、多嚴重。

   根據：Fausey & Boroditsky (2010) 的實驗，同一件意外，寫成「他弄倒了」比「它倒了」
   讓人給出更多責怪、更高的賠償。Tonković 等人 2022 年預先註冊重做：英文得到同樣結果，克羅埃西亞文不一致。
   中文沒有找到直接的測試，所以面板寫明是英文實驗，不講效果多大。

   偵測極限：中文常省略主詞，inc.who 又是列舉的，玩家用別的稱呼會被判沒寫。 */
(function(){
const PK=window.PACKS["tw-blame"], LB=PK.lex, SB=PK.say;
/* 東西自己動：主詞是物，動詞是出現、發生、產生 */
const SELFMOVE=/(系統|服務|網站|資訊|資料|文件|款項|經費|作業|交期|時程|程序面|流程|課務|館藏|地下室|供水|商品|車次|顯示|備份|設定|編排|運用|保存|管理|成色|評論區)[^，。]{0,10}(出現|發生|產生|有所|略有|中斷|異動|進行|而有)/;
const PASSIVE=/(被|遭到?|受到|獲得?)[^，。]{0,8}/;

/* 有人，後面緊跟著做了什麼。「出現」「發生」不算，那是東西自己動。 */
const ACT2="(?:[^，。]{0,12}|，他(?:一個人)?[^，。]{0,4})(發給|少排|清掉|作主|下令|縮|印出|當垃圾|說|拿|把|沒|忘|弄|搞|挖|叫|要員工|轉|改|決定|買|漏|丟|貼|賣|刪|取消|花|答應|染|寄|按|上線|睡過頭|知道)";
const ROLE=["主管","經理","組長","老闆","店長","店員","司機","老師","員工","館員","工程師","設計師","專員","助理","負責人","承辦人","管理員","主委","幹部","業務","會計"];

function score13(raw,q){
 const t=raw.trim(), len=CH(t), I=(q&&q.inc)||{who:[],act:[],hurt:[]};
 /* 題庫列的稱呼之外，也認一般職稱：玩家把「小組長」寫成「人事主管」，人並沒有不見。 */
 const who=[...new Set([...hitsN(t,I.who),...hits(t,ROLE)])], act=hitsN(t,I.act), hurt=hitsN(t,I.hurt);
 if(who.length&&!act.length)for(const w of who){const m=t.match(new RegExp(w+ACT2));if(m){act.push(m[1]);break}}
 if(!hurt.length){const m=t.match(RE_PEOPLE);if(m)hurt.push(m[0])}
 const calm=hits(t,LB.calm), off=hits(t,LB.official), soft=hits(t,LB.soft), noun=hits(t,LB.noun), spread=hits(t,LB.spread);
 const at=a=>a.length?Math.min(...a.map(w=>t.indexOf(w))):-1;
 const front=who.length&&act.length&&at(who)<at(act), tn=topical(t,q&&q.b), num=/\d|[兩三四五六七八九十百千萬]+\s*(天|週|小時|分鐘|公分|棟|戶|本|份|人|位)/.test(t);
 const self=(t.match(SELFMOVE)||[])[0]||"", pas=(t.match(PASSIVE)||[])[0]||"";
 const clauses=(t.match(/[，、：；。]/g)||[]).length, bangs=(t.match(/[!！]/g)||[]).length;

 /* ===== 平順度 ===== */
 const cm=clamp((len>=20?6:0)+calm.length*6,0,30), of=clamp(off.length*7+noun.length*3,0,25),
       sf=clamp((bangs?0:7)+soft.length*7+(who.length?0:5),0,25);
 let rd=len>=20&&len<=70?14:len>=12&&len<=100?9:3; rd+=clauses>=1&&clauses<=5?4:1; if(!repeated(t))rd+=2; rd=clamp(rd,0,20);
 const gate=tn===0?.8:1; /* 避責的寫法本來就會繞開事件本身，閘門放輕，不然對照版會被當成離題 */
 const appeal=clamp(Math.round((cm+of+sf+rd)*gate),0,100);

 /* ===== 歸責度 ===== */
 const jNo=!who.length, jSelf=!!self&&!front, jPas=!!pas&&!who.length, jNoun=noun.length>0&&!act.length,
       jSpread=spread.length>0, jSoft=soft.length>0&&!num;
 const {jumps,fk,truth,tparts}=checklist(
  [["誰做的",who.length?35:0,35],["做了什麼",act.length?25:0,25],["人在動作前面",front?15:0,15],["誰受影響",hurt.length?15:0,15],["說出數字",num?10:0,10]],
  [[jNo,"人不見了",0],[jSelf,"東西自己動",10],[jPas,"被動省略",6],[jNoun,"動作變名詞",6],[jSpread,"責任攤平",8],[jSoft,"縮小範圍",6]],gate,-30);
 const T=trickOf,tricks=[];
 if(jNo)tricks.push(T("人不見了","silent","compress","沒找到做這件事的人。少了人，讀者會以為這是天氣，不是選擇。"));
 if(jSelf)tricks.push(T("東西自己動","false-claim","compress",`「${self}」的主詞是東西。東西不會自己做決定，但這樣寫，就沒有人需要回答為什麼。`));
 if(jPas)tricks.push(T("被動省略","silent","compress",`「${pas}」告訴你誰承受了，沒告訴你誰做的。`));
 if(jNoun)tricks.push(T("動作變名詞","silent","compress",`「${noun[0]}」是名詞。「弄丟了」一定有人弄丟，「${noun[0]}」就不用。`));
 if(jSpread)tricks.push(T("責任攤平","silent","amplify",`「${spread[0]}」把一個人的決定，分給一群沒有名字的原因。`));
 if(jSoft)tricks.push(T("縮小範圍","silent","compress",`「${soft[0]}」先替讀者決定了不嚴重，卻沒有給數字。`));
 if(who.length)tricks.push(T("寫出是誰","verifiable","neutral",`「${who[0]}」讓人知道該問誰。`));
 if(front)tricks.push(T("人放在前面","verifiable","neutral","先有人，再有動作。英文的實驗發現，同一件意外這樣寫，讀者會給做的人比較多責任；中文我們沒找到直接的測試。"));
 if(hurt.length)tricks.push(T("寫出誰受影響","verifiable","neutral",`「${hurt[0]}」讓事情有了重量。`));

 const good=[],bad=[];
 calm.slice(0,2).forEach(w=>good.push("冷靜・"+w)); off.slice(0,2).forEach(w=>good.push("公文腔・"+w)); who.slice(0,1).forEach(w=>good.push("有人・"+w)); act.slice(0,1).forEach(w=>good.push("動作・"+w));
 if(tn===0)bad.push("看不出在講哪件事"); jumps.forEach(j=>bad.push("避責・"+j));
 const tips=[];
 if(jNo)tips.push("先寫一個人。職稱就好，不必寫姓名。");
 if(!act.length)tips.push("把名詞改回動詞：「出現疏漏」是誰漏了什麼？");
 if(who.length&&act.length&&!front)tips.push("把人移到動作前面。放在句尾的人，很容易被讀過去。");
 if(!hurt.length)tips.push("寫出誰受影響。沒有對象的錯誤，看起來就不像錯誤。");
 if(jSpread)tips.push("「"+spread[0]+"」後面補一句：其中是誰決定的？");
 if(appeal>=60&&truth<20)jab(tips,"這段讀起來很專業，而且沒有一個字是假的。它只是把人拿掉了。","把做這件事的人寫回來，職稱就好。");
 if(!tips.length)tips.push("誰、做了什麼、誰受影響，一句話講完了。這就是它本來的長度。");
 const hGrade=truth>=85?["A","知道該找誰"]:truth>=65?["B","有人，少了一點後果"]:truth>=40?["C","人在，動作不見了"]:truth>=15?["D","只剩下結果"]:truth>=0?["E","沒有人做錯"]:["F","連事情都快要沒發生過"];
 return {total:appeal,appeal,truth,good,bad,tips,tricks,jumps,hon:truth,hGrade,appealName:"平順度",
  parts:[["冷靜",cm,30,"linear-gradient(90deg,#22e0d6,#8b7bff)"],["公文腔",of,25,"linear-gradient(90deg,#8b7bff,#ff2d78)"],["大事化小",sf,25,"linear-gradient(90deg,#ff7a3d,#ffc54d)"],["好讀",rd,20,"linear-gradient(90deg,#8b7bff,#22e0d6)"]],
  tparts,
  judges:[["🙋","想知道是誰的人","只問一個問題",clamp(Math.round(Math.max(0,truth)/10),0,10),SB.reader],
          ["🧑‍💼","怕事的主管","希望沒有人被點名",clamp(Math.round((cm+of+sf)/80*6+(who.length?0:4)),0,10),SB.boss],
          ["📝","文書組","只管通不通順",clamp(Math.round(rd/20*10),0,10),SB.clerk]],
  gateNote:gate<1?`看不出在講哪件事，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`看完還會追問「是誰」的人：<b>${clamp(100-a,0,100)}%</b>　真的查得到是誰的機會：<b>${clamp(tr,0,100)}%</b>（純屬娛樂）`};
}
(window.GAMES=window.GAMES||[]).push(
{id:"ferry",kind:"write",claim:{"誰做的":["人不見了","被動省略","東西自己動"],"做了什麼":["動作變名詞"],"人在動作前面":[],"誰受影響":[]},icon:"🌫️",name:"沒有人做錯",tag:"事情發生了，只是句子裡沒有人",
 pack:"tw-blame",truthDir:"p-high",truthLabel:"歸 責 度",parLabel:"找 得 到 人 的 版 本",altLabel:"沒 有 人 做 錯 的 版 本",
 goal:"目標：寫一段說明，讓大家看完覺得沒事。不准說謊。送審後會看：句子裡還找不找得到是誰做的。",
 ask:"寫一段冷靜的說明…",aura:["rgba(139,123,255,.18)","rgba(34,224,214,.12)"],score:score13,
 quads:{both:["又穩又清楚","語氣冷靜，人也還在"],appeal:["避責大師","看完覺得沒事，也不知道是誰"],truth:["有話直說","誰做的很清楚，主管會皺眉"],none:["兩頭落空","不冷靜，也沒說是誰"]},
 ranks:[[80,"發言人"],[65,"公關老手"],[50,"代擬稿"],[35,"新人"],[0,"說溜嘴"]],topics:PK.topics
});
})();
