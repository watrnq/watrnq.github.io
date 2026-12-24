/* ===================== 共用工具 ===================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

/* 261223 r4b：hits 改成「去重 ＋ 只取最長命中」。
   原本是 arr.filter(w=>t.includes(w))，於是詞庫裡「短詞是長詞的子字串」
   會讓同一個語言現象被算兩次（慘⊂最慘、全網⊂震驚全網⋯⋯ g1 有 11 組、g2 有 13 組），
   「震驚全網」的懲罰因此變成設計值的兩倍。
   修法刻意不是把詞庫改成互不為子字串 —— 那會失去覆蓋率，
   「慘」確實需要能單獨命中別的標題。去重同時也修掉 au 重複寫兩次的「上班族」。 */
const hits=(t,arr)=>{
 const m=[...new Set(arr)].filter(w=>t.includes(w));
 return m.filter(w=>!m.some(o=>o!==w&&o.includes(w)));
};

const CH=s=>[...s].length;
const band=s=>s>=8.5?3:s>=6.5?2:s>=4?1:0;
function repeated(s){for(let i=0;i<s.length-5;i++){const g=s.slice(i,i+3);if(/[，。、！？「」\s]/.test(g))continue;if(s.indexOf(g,i+3)>-1)return true}return false}
const FOUR=t=>(t.match(/[\u4e00-\u9fff]{4}/g)||[]).length;

/* 題材辨識度：作品和素材共用幾個詞。讀者看不出在講什麼，就不會點。 */
const STOP=/[的了是在有和與及對於這那我你他它就都也很更最個們一不]/;
function topical(t,b){
 if(!b)return 0;
 const clean=[...b].filter(c=>/[\u4e00-\u9fff]/.test(c)&&!STOP.test(c)).join("");
 const g=new Set(); for(let i=0;i<clean.length-1;i++)g.add(clean.slice(i,i+2));
 let n=0; for(const x of g)if(t.includes(x))n++;
 return n;
}

/* 261223 r4b 新增：novel() 是 topical() 的反向 —— 標題講了素材裡沒有的東西。
   起因是使用者回報的一則：素材「社區電梯裡貼出了第七張公告」，
   玩家寫「社區電梯驚傳公告！七天後即將拆遷」，題材辨識度拿滿 20/20、
   真實性 72 判「乖寶寶・誠實」。topical 量的是重疊，對新增完全無感，
   而真實性那條軸從頭到尾沒有拿標題和素材比對過。

   **這一項只顯示、不計分。** 本輪拿題庫 48 題量過：
   誠實版 p 有 34/48 題會新增數字，對照版 k 只有 13/48 ——
   誠實版靠補具體細節把標題寫實（「少了兩公升」「200 個客人」「第 67 頁」），
   所以「新增＝捏造」在這個遊戲是反向指標，拿來扣分會把 p/k 分離度拉垮。
   真正要抓的是「替換事件」而不是「補充細節」（拆遷 vs 兩公升），
   那需要素材與標題配對的語料，現在沒有。先把它攤在拆解面板上給玩家自己看。 */
const NUMRE=/\d+(?:\.\d+)?|[一二三四五六七八九十百千萬兩半]+/g;
const numsIn=s=>[...new Set(String(s).match(NUMRE)||[])];
function novel(t,b){
 if(!b)return {w:[],n:[]};
 const stop=/[的了是在有和與及對於這那我你他它就都也很更最個們一不會把被讓從到但卻而且又再沒]/;
 /* 取「連續都不在素材裡」的片段，不要逐一吐 2-gram ——
    第一版吐出「天後」「後即」這種碎片，而真正該指出的「拆遷」反而被截掉了。
    連續片段讀起來就是人會指的那一塊：「驚傳」「天後即將拆遷」。 */
 const ok=c=>/[\u4e00-\u9fff]/.test(c)&&!stop.test(c)&&!b.includes(c);
 const runs=[]; let cur="";
 for(const c of t){ if(ok(c))cur+=c; else{ if(CH(cur)>=2)runs.push(cur); cur="" } }
 if(CH(cur)>=2)runs.push(cur);
 const w=[...new Set(runs)];
 const bn=numsIn(b);
 const n=numsIn(t).filter(x=>!bn.some(y=>y.includes(x)||x.includes(y)));
 return {w,n};
}

/* 261223 r4b（待判斷 F 定案）：分級不再手填，由兩個欄位導出。
   261224 r6（待判斷 G、H 定案，走第三條路）：ep 從四個值收回三個。

   ep ＝ 認識論地位（這招對「可查證性」做了什麼）
     verifiable  提供讀者能自行查證的東西（具名、機構、金額、完整引述）
     silent      沒提供可查證的東西，但也沒宣稱自己有
     false-claim 偽稱自己有可查證性
   mech ＝ 作用機制（這招對讀者的處理歷程做了什麼）
     amplify   提高處理量
     compress  壓縮判斷餘裕 —— 讓讀者在「還能不能判斷」這件事上失去空間
     neutral   無可驗證影響

   **compress 的語意是 r6 放寬的，這是 G、H 兩題收斂成同一個改法的關鍵。**
   原本寫「壓縮思考時間」，那個定義只容得下時間急迫一招，於是
     G（absolute 該不該降 soft）只能靠 lv 開例外，
     H（vague 要不要第四個 ep 值 withhold）只能靠新增一個值，
   兩題各自長出一套機制。放寬成「壓縮判斷餘裕」之後兩題都自然導出：
     absolute     消滅例外 → 讀者不會再去想反例 → 判斷餘裕被壓縮 → hard
     vague        把主角藏起來 → 讀者沒有東西可以判斷要不要點 → hard
     urgentScarce 數量是寫的人決定的 → 搶不搶得到壓縮的也是餘裕不是時間
   r5 說的「urgentScarce 和 G 落在同一個語意缺口上」就是這件事。
   withhold 因此不必存在：「主動藏」與「沒提到」的差別由 mech 表達
   （compress vs amplify），不必再在 ep 上多開一個值。 */
const lvOf=(ep,mech)=>(ep==="false-claim"||mech==="compress")?"hard"
                     :ep==="verifiable"?"good":"soft";
