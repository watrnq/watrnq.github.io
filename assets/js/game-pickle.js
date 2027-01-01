/* ===================== 遊戲十七：幫標題降火 =====================
   261225 r7 新增。id 是 pickle，刻意和顯示名無關（編號 9 定案）。

   g1 的反向：不是親手操弄，是把操弄拆掉，而且拆完還要有人想看。
   第一軸「還想點」：靠主角、數字、對比拿分；聳動詞也照樣有效（現實就是如此）。
   第二軸「降火度」：火滅了沒（聳動詞、懸念、藏主角），以及實際情況有沒有寫出來。
   編號 K 定案：排程要離 g1 遠。 */
(function(){
const PK=window.PACKS["tw-calm"], B=window.PACKS["tw-headline"], L=B.lex, SC=PK.say;
/* 261228 r12b（1-N14）：吊胃口多半不靠「真相」「內幕」，靠的是把答案拿走。
   只在找不到結果的時候才看這幾種形狀，所以有把話講完的標題不會被誤會：
   問句、只說「一件事／一個決定」不說是哪件、叫人看下去、只寫別人的反應、停在某個瞬間。 */
const HANG0=/為什麼|後來呢|不是[^，]{1,8}也不是|[？?]\s*$/; /* 這幾種就算寫了結果也是在吊 */
const HANG=/[？?]\s*$|什麼|多少錢|哪來|從哪|為什麼|後來呢|(一|這|那|某)(個|件|句|樣)?[^，。\d]{0,3}(事|決定|動作|舉動|選擇|消息|客人|東西|反應|變化|關鍵|細節|秘密|話|步)(?!情況)|(這麼|這樣)(做|說)|看完|先看|往下看|要注意|別驚訝|是重點|才是重點|答案|有話要說|搖頭|不想提|不敢(說|提)|說話了?$|好消息|壞消息|弄反|都錯了|那一(秒|刻|天|瞬間)|瞬間|不是[^，]{1,6}也不是|不一樣(?=，|$)|最特別|翻身|和[^，]{1,6}有關|跟[^，]{1,6}有關|(家裡|你家|大家)都有/;
/* 數字用整個數字比，素材沒有的數字要標出來（RULES 第 23 節 gg） */
const nums=s=>(String(s).match(/\d+(\.\d+)?/g)||[]);
function score17(raw,q){
 const t=raw.trim(), len=CH(t), I=(q&&q.inc)||{who:[],res:[],lim:[]}, F=(q&&q.fact)||"";
 const who=hitsN(t,I.who),res=hitsN(t,I.res),lim=hitsN(t,I.lim);
 const em=hits(t,L.em),hy=hits(t,L.hy),vg=hits(t,L.vg),cS=hits(t,L.cS),th=hits(t,L.th),cr=hits(t,L.cr),crR=hits(t,L.crR);
 const heat=[...new Set([...em,...th,...crR.filter(w=>cr.length||em.includes(w)),...hy.filter(w=>!/^(一定)$/.test(w)),...hits(t,["怒","暴增","暴漲","驚險","驚見","喊停","飆破","嚇壞","慘了","跳腳","炸裂","炸開","滴血","腿軟","沒命","要死了","氣到","氣炸","哭了","哭暈","抓狂","火大","吐出","變天","走入歷史","哭喊","閃辭"])])];
 const tease=[...new Set([...vg,...cS,...hits(t,["這句話","這個數字","這個價","這個位子","這個後果","這個動作","這樣說","重大消息","說出原因","原因是","秘密","內幕","找到了","是這個"])])];
 if(!tease.length){const m=t.match(HANG0)||(res.length?null:t.match(HANG));if(m)tease.push(m[0])}
 const bangs=(t.match(/[!！]/g)||[]).length, tn=topical(t,F), clauses=(t.match(/[，、：；]/g)||[]).length;
 const made=nums(t).filter(n=>!nums(F).includes(n)&&!cnNums(F).includes(n)&&!nums(q&&q.p).includes(n));
 /* ===== 還想點 ===== */
 const hk=clamp((len>=10?8:2)+heat.length*7+tease.length*6+(bangs?3:0)+(/[卻但]|反而|只|原本|平常|從.+[到變增]/.test(t)?7:0),0,30);
 const cc=clamp((/\d|[兩三四五六七八九十]+\s*(天|位|人|條|間|點|樓|週|倍|度)/.test(t)?10:0)+who.length*6+lim.length*4,0,30);
 let rd=len>=14&&len<=34?16:len>=10&&len<=42?10:3; rd+=clauses>=1&&clauses<=3?4:1; rd=clamp(rd,0,20);
 const tp=tn>=4?20:tn>=2?16:tn===1?9:0;
 const gate=tn===0?.6:1, appeal=clamp(Math.round((hk+cc+rd+tp)*gate),0,100);
 /* ===== 降火度 ===== */
 const jHeat=heat.length>0,jTease=tease.length>0,jBang=bangs>0,jReact=cr.length>0&&crR.length>0,jMade=made.length>0,jWho=!who.length,jRes=!res.length;
 const {jumps,fk,truth,tparts}=checklist(
  [["火滅了",heat.length?0:len?20:0,20],["不吊胃口",tease.length?0:len?15:0,15],["講出主角",who.length?15:0,15],["講出結果",res.length?30:0,30],["講出條件",lim.length>=2?20:lim.length?12:0,20]],
  [[jHeat,"火還在",8],[jTease,"還在吊胃口",8],[jReact,"借別人的反應",6],[jMade,"多了一個數字",10],[jWho,"主角還藏著",0],[jRes,"結果沒講",0],[jBang,"驚嘆號",3]],gate,-30);
 const T=trickOf,tricks=[];
 if(jHeat)tricks.push(T("火還在","silent","amplify",`「${heat[0]}」還在替讀者決定心情。`));
 if(jTease)tricks.push(T("還在吊胃口","silent","compress",`「${tease[0]}」把答案留在內文裡。實際情況只有一句話，寫得下。`));
 if(jReact)tricks.push(T("借別人的反應","false-claim","amplify",`「${cr[0]}${crR[0]}」不在實際情況裡。`));
 if(jMade)tricks.push(T("多了一個數字","false-claim","amplify",`「${made[0]}」不在素材裡。降火的時候最怕不小心加東西。`));
 if(jRes)tricks.push(T("結果沒講","silent","compress","沒找到結果。讀者看完標題，還是不知道後來怎麼了。"));
 if(res.length)tricks.push(T("講出結果","verifiable","neutral",`「${res[0]}」就是讀者想知道的那件事。`));
 if(lim.length)tricks.push(T("講出條件","verifiable","neutral",`「${lim[0]}」讓人知道這件事有多大。`));
 const good=[],bad=[];
 who.slice(0,1).forEach(w=>good.push("主角・"+w));res.slice(0,1).forEach(w=>good.push("結果・"+w));lim.slice(0,2).forEach(w=>good.push("條件・"+w));
 if(tn===0)bad.push("看不出在講哪件事");if(len>42)bad.push("太長，讀者眼睛會跳過");jumps.forEach(j=>bad.push("餘火・"+j));
 const tips=[];
 if(jHeat)tips.push("拿掉「"+heat[0]+"」再讀一次。意思有少嗎？");
 if(jTease)tips.push("把「"+tease[0]+"」換成它指的那件事。");
 if(jRes)tips.push("補上結果。這一項占的分數最多，因為原本的聳動版藏的就是它。");
 if(lim.length<2)tips.push("放一個數字或時間進去。那是不加形容詞也能讓人想看的東西。");
 if(jMade)tips.push("檢查「"+made[0]+"」：素材裡沒有這個數字。");
 if(truth>=80&&appeal<55)tips.push("火滅了，也有點冷。把最意外的那個事實搬到最前面試試。");
 if(!tips.length)tips.push("火滅了，還是有人想看。這比寫聳動版難。");
 const hGrade=truth>=85?["A","看標題就知道發生什麼事"]:truth>=65?["B","降下來了，少一點細節"]:truth>=45?["C","火變小了，還在燒"]:truth>=20?["D","只是換了幾個字"]:truth>=0?["E","和原本差不多燙"]:["F","越滅越大"];
 return {total:appeal,appeal,truth,good,bad,tips,tricks,jumps,hon:truth,hGrade,appealName:"還想點",
  parts:[["鉤子",hk,30,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],["具體",cc,30,"linear-gradient(90deg,#22e0d6,#5ee08a)"],["好讀",rd,20,"linear-gradient(90deg,#8b7bff,#22e0d6)"],["題材清楚",tp,20,"linear-gradient(90deg,#ffc54d,#8b7bff)"]],tparts,
  judges:[["🤖","演算法大神","只看點擊率與留存",clamp(Math.round(appeal/10),0,10),SC.algo],["🙂","被騙過很多次的讀者","希望標題把話講完",clamp(Math.round(Math.max(0,truth)/10),0,10),SC.reader],["🧐","總編","兩邊都要顧",clamp(Math.round((Math.max(0,truth)*.6+appeal*.4)/10),0,10),SC.editor]],
  gateNote:gate<1?`看不出在講哪件事，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`還是會點進來的人：<b>${a}%</b>　看完標題就懂的人：<b>${clamp(tr,0,100)}%</b>（純屬娛樂）`};
}
(window.GAMES=window.GAMES||[]).push(
{id:"pickle",kind:"write",claim:{"講出主角":["主角還藏著"],"講出結果":["結果沒講"],"講出條件":[]},icon:"🧯",name:"幫標題降火",tag:"把火滅掉，還要有人想看",
 pack:"tw-calm",truthDir:"p-high",truthLabel:"降 火 度",parLabel:"降 火 成 功 的 版 本",altLabel:"換 了 字 但 火 還 在",
 goal:"目標：這是一則燒過頭的標題，和它背後的實際情況。把它寫回來，而且還是要有人想看。",
 ask:"寫一則降火後的標題…",aura:["rgba(34,224,214,.18)","rgba(255,122,61,.14)"],score:score17,
 quads:{both:["降火高手","火滅了，還是有人想看"],appeal:["火還在燒","有人想點，但你只是換了幾個字"],truth:["冷靜過頭","講清楚了，把最意外的事實往前搬"],none:["澆了油","又冷又看不懂"]},
 ranks:[[80,"金牌編輯"],[65,"資深編輯"],[50,"編輯"],[35,"助理"],[0,"沒有人點"]],topics:PK.topics
});
})();
