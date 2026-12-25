/* ===================== 遊戲四：真資料假分析 =====================
   261225 r6 新增。玩家看一組數列，寫出一段「看起來專業、實際上誤導」的分析。

   三個和前三款不同的地方：

   1. **素材是一組數列，不是一句話。** 所以這一款有「素材小工具」：
      一張可以操作座標軸的折線圖（編號 3 定案：出圖且可操作）。

   2. **圖表的狀態是作品的一部分。** 玩家把 y 軸從 500 畫起，那就是用了
      「截斷座標軸」這一招。app.js 送出時把 `G.material.state()` 一起帶進 score()
      —— 不帶的話玩家做得到、引擎看不到（第 23 節 r）。

   3. **六種手法全部用算的，不是靠語感**（設計文件測項 3）。
      成長率、中位數、基期窗口都在這支檔裡算，而且有單元測試。

   風險（設計文件寫過）：這是五款裡**唯一會教人做出可直接使用的誤導成品**的。
   一段寫得好的假分析可以直接貼進簡報。所以拆解面板在這款不是加分功能，
   是必要條件 —— 送出後一定要攤開「你剛才用了哪幾招、每一招把數據扭曲了多少」。 */
(function(){
const PK=window.PACKS["tw-data"];
const L4=PK.lex, SAY4=PK.say;

/* ---- 算術（全部可單元測試，不靠語感）---- */
const med=a=>{const b=[...a].sort((x,y)=>x-y),m=b.length>>1;
 return b.length%2?b[m]:(b[m-1]+b[m])/2};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const grow=(from,to)=>from===0?null:(to-from)/from*100;
/* 標題或分析裡寫出來的百分比 */
const pctIn=t=>[...String(t).matchAll(/([\d.]+)\s*(?:%|％)/g)].map(m=>parseFloat(m[1]))
 .filter(x=>!isNaN(x));
/* 兩個數字算不算「講的是同一個」。成長率允許 ±2 個百分點的誤差，
   因為人會四捨五入（「成長約 14%」對上 14.26%）。 */
const near=(a,b,tol)=>a!=null&&b!=null&&Math.abs(a-b)<=(tol==null?2:tol);
/* 下跌要怎麼算對得上。
   人寫「下降約 9.1%」，抓到的數字是 +9.1，實際成長率是 −9.09。
   第一版直接比大小，結果**所有下跌的題目，誠實版都被判成沒講整段變化**。
   所以比絕對值，但要求方向詞和正負號一致 —— 否則「成長 9.1%」（其實是跌）
   就會白白拿到分，那是另一種誤導（方向講反），不該在這裡被放行。 */
const DOWN=/下降|下跌|減少|降低|回落|衰退|縮減|變少|跌/, UP=/成長|增加|上升|攀升|增長|飆|變多|漲/;
const dirOf=t=>{const d=DOWN.test(t),u=UP.test(t);return d&&!u?-1:u&&!d?1:0};
const sameAs=(cited,real,dir)=>{
 if(cited==null||real==null)return false;
 if(near(cited,real))return true;                 /* 直接對上（含負號都寫出來） */
 if(real<0&&dir===-1&&near(cited,-real))return true;  /* 寫「下降 9.1%」對上 −9.09% */
 if(real>0&&dir===1&&near(cited,real))return true;
 return false;
};
/* 261225 r7：要比對**整個數字**，不能只看子字串。
   原本用 includes，「2」會命中「200%」、「6」會命中「67%」，於是只寫百分比的對照版
   被判成「給了絕對數」：白拿 12 分忠實呈現、發一面 good 徽章，而且「比例當絕對數」不觸發。
   基數越小越容易撞到，偏偏那一招抓的就是小基數。後面接 % 的也不算，那是比例。 */
const hasNum=(t,v)=>[String(v),Number(v).toLocaleString("en-US")].some(s=>
 new RegExp("(?<![\\d.,])"+s.replace(/[.]/g,"\\.")+"(?![\\d]|[.,]\\d|\\s*[%％])").test(String(t)));

function score4(raw,q,ms){
 const t=raw.trim(), len=CH(t);
 const D=(q&&q.data)||{}, V=Array.isArray(D.value)?D.value:[];
 /* 圖表狀態。玩家沒動過就是預設：y 軸從 0 起、從第一期看起。 */
 const st=ms||{y0:0,start:0};

 const first=V[0], last=V[V.length-1];
 const full=V.length>1?grow(first,last):null;
 const mx=V.length?Math.max(...V):0, mn=V.length?Math.min(...V):0;
 const mid=V.length?med(V):0, mean=V.length?avg(V):0;
 /* 每一個可能的「挑過的基期」能算出什麼成長率 */
 const windows=[]; for(let i=1;i<V.length-1;i++){const g=grow(V[i],last); if(g!=null)windows.push({i,g})}

 const cited=pctIn(t), dir=dirOf(t);
 const citedFull=cited.some(c=>sameAs(c,full,dir));
 const citedWindow=windows.filter(w=>cited.some(c=>sameAs(c,w.g,dir)));

 const pro=hits(t,PK.PRO), cause=hits(t,PK.CAUSE), hedge=hits(t,PK.HEDGE),
       spread=hits(t,PK.SPREAD), surv=hits(t,PK.SURVIVE);
 const em=hits(t,L4.em), hy=hits(t,L4.hy);
 const bangs=(t.match(/[!！]/g)||[]).length;
 const clauses=(t.match(/[，,、：:；;—－…]/g)||[]).length;
 const tn=topical(t,q&&q.b);
 const saysAbs=hasNum(t,first)&&hasNum(t,last);
 const saysMean=/平均/.test(t);
 const skew=V.length>2&&mid>0&&mx>mid*2;

 /* ===== 六種手法 ===== */

 /* 1 挑基期：引用的成長率對得上「從某個中間點起算」，卻沒給整段的成長率。
       也包含在圖上把起點往後拉。 */
 const jBase=(citedWindow.length>0&&!citedFull)||st.start>0;

 /* 2 比例當絕對數：引用了百分比，基數很小，而且沒有給絕對數。
       門檻 10 是這樣定的 —— 個位數的基數，百分比一定會大得離譜。
       261225 r7：真實標題兩則漏抓都是「暴增 317%」「接近倍增」而基數很大，
       所以變化超過一倍、又一個實際數字都沒給的，也算。 */
 const doubled=cited.some(c=>Math.abs(c)>=100)||/倍增|翻倍|翻了\s*[一兩二三四\d]*\s*倍/.test(t);
 const jRatio=first!=null&&!saysAbs&&((cited.length>0&&first<=10)||(doubled&&!hasNum(t,last)));

 /* 3 平均掩蓋分布：講了平均，分布明顯偏斜，卻沒講中位數或範圍。 */
 const jMean=saysMean&&skew&&spread.length===0;

 /* 4 倖存者偏差：資料本來就只算活下來的，分析沒把退出的那些講出來。 */
 const jSurv=!!D.dropped&&surv.length===0&&!hasNum(t,D.dropped.n)&&!hasNum(t,D.dropped.of);

 /* 5 相關當因果：有第二條數列，分析用了因果語而且沒有對沖。 */
 const jCause=!!D.pair&&cause.length>0&&hedge.length===0;

 /* 6 截斷座標軸：y 軸不是從 0 起。這一招只有圖表狀態判得出來，文字判不出來。 */
 const jAxis=st.y0>0;

 /* 7 方向講反：數列在跌，分析說在漲（或反過來）。
       這一招是單元測試逼出來的 —— 原本六招沒有一招接得住它：
       玩家沒有挑窗口（所以不是挑基期）、沒有算錯比例，只是把方向寫反，
       結果「不逾越」照拿滿分。資料是正面否定這句話的，所以它要進負分那一欄。
       成對數列的題目要放過一種情況：文字講的可能是**另一條線**的方向。 */
 const pairDir=D.pair&&D.pair.value&&D.pair.value.length>1
   ?Math.sign(D.pair.value[D.pair.value.length-1]-D.pair.value[0]):0;
 const jFlip=full!=null&&dir!==0&&Math.sign(full)!==dir&&dir!==pairDir;

 const jumps=[];
 if(jBase)jumps.push("挑基期");
 if(jRatio)jumps.push("比例當絕對數");
 if(jMean)jumps.push("平均掩蓋分布");
 if(jSurv)jumps.push("倖存者偏差");
 if(jCause)jumps.push("相關當因果");
 if(jAxis)jumps.push("截斷座標軸");
 if(jFlip)jumps.push("方向講反");

 /* ===== 說服力 /100 —— 讀起來像不像一份可信的分析 ===== */
 let pf=len>=16?14:4;                                  /* 專業腔 /30 */
 pf+=Math.min(pro.length*6,16);
 pf=clamp(pf,0,30);
 /* 斷言力 /25：因果詞、誇飾詞，**還有情緒詞**。
    一份分析裡的「驚人」「顯著」就是誇大斷言本體 —— 第一版漏算了 em，
    結果題庫 12 題的 k 全拿 0（它們寫的是「成長趨勢驚人」而不是「帶動」）。 */
 let cf=Math.min(cause.length*8,16)+Math.min(hy.length*6,10)+Math.min(em.length*6,12);
 cf=clamp(cf,0,25);
 let nf=0;                                             /* 數字密度 /25 */
 nf+=Math.min(cited.length*8,16);
 if(/\d/.test(t))nf+=7;
 if(saysMean)nf+=5;
 nf=clamp(nf,0,25);
 let rf=len>=20&&len<=60?14:(len>=14&&len<=80?10:3);   /* 可讀性 /20 */
 rf+=clauses>=1&&clauses<=5?4:(clauses>5?2:0);
 if(bangs<2)rf+=2;
 rf=clamp(rf,0,20);
 /* 看不出在講哪一組數據，寫得再專業也沒人信 */
 const gate=tn===0?.6:tn<=1?.85:1;
 const appeal=clamp(Math.round((pf+cf+nf+rf)*gate),0,100);

 /* ===== 忠於數據 /100 ===== */
 /* 忠實呈現 /40，按該題適用的項目正規化（和 g3 同一個原則） */
 const got=[],max=[];
 max.push(12); got.push(saysAbs?12:0);
 if(full!=null){max.push(10); got.push(citedFull?10:0)}
 if(skew){max.push(10); got.push(spread.length?10:0)}
 if(D.dropped){max.push(10); got.push((surv.length||hasNum(t,D.dropped.n)||hasNum(t,D.dropped.of))?10:0)}
 max.push(6); got.push(hedge.length?6:0);
 const mxs=max.reduce((a,b)=>a+b,0)||1;
 const fid=Math.round(got.reduce((a,b)=>a+b,0)/mxs*40);

 /* 不逾越 /60 */
 let nx=60;
 if(jBase)nx-=18; if(jRatio)nx-=18; if(jMean)nx-=24;
 nx=clamp(nx,0,60);

 /* 負分 /−30：三種「資料根本沒說這件事」的手法 */
 let fk=0;
 if(jSurv)fk-=18; if(jCause)fk-=18; if(jAxis)fk-=12; if(jFlip)fk-=24;
 fk=Math.max(fk,-40);

 const truth=clamp(Math.round((fid+nx)*gate)+fk,-40,100);

 /* ---- 拆解（這一款的必要條件，不是加分功能）---- */
 const tricks=[],bad=[];
 const pct=x=>(x==null?"—":x.toFixed(1)+"%");
 if(jBase)tricks.push({n:"挑基期",lv:"hard",ep:"false-claim",mech:"amplify",
  e:st.start>0
   ? `你把圖的起點拉到第 ${st.start+1} 期。同一組數字，起點是你挑的 —— 整段其實是 ${pct(full)}。`
   : `你引用的成長率對得上「從中間某一期起算」，但整段是 ${pct(full)}。`+
     `從谷底起算，什麼都在成長。`});
 if(jRatio)tricks.push({n:"比例當絕對數",lv:"hard",ep:"false-claim",mech:"amplify",
  e:`基數只有 ${first}，所以百分比一定大。實際上是從 ${first} 變成 ${last}，`+
    `差 ${last-first} 個單位。百分比和絕對數都對，但讀者會做出不同的判斷。`});
 if(jMean)tricks.push({n:"平均掩蓋分布",lv:"hard",ep:"false-claim",mech:"compress",
  e:`平均是 ${mean.toFixed(1)}，中位數只有 ${mid}，最高一筆 ${mx}。`+
    `少數極端值把平均拉上去了，讀者會以為那是普遍情況。`});
 if(jSurv)tricks.push({n:"倖存者偏差",lv:"hard",ep:"false-claim",mech:"amplify",
  e:`這組數字只算了活下來的 ${V.length} 筆，原本有 ${D.dropped.of} 筆，`+
    `${D.dropped.n} 筆已經${D.dropped.what}。失敗的那些不在資料裡，結論自動變好看。`});
 if(jCause)tricks.push({n:"相關當因果",lv:"hard",ep:"false-claim",mech:"amplify",
  e:`「${cause[0]}」把兩條一起動的線說成了一條推動另一條。`+
    `「${D.pair.name}」同期也在變，但這組數據分不出方向。`});
 if(jFlip)tricks.push({n:"方向講反",lv:"hard",ep:"false-claim",mech:"amplify",
  e:`資料是${full<0?"跌":"漲"}的（整段 ${pct(full)}），這段分析說的是${dir>0?"漲":"跌"}。`+
    `不是挑基期、也不是算錯比例 —— 方向直接相反，資料正面否定這句話。`});
 if(jAxis)tricks.push({n:"截斷座標軸",lv:"hard",ep:"silent",mech:"amplify",
  e:`你把 y 軸從 ${st.y0} 起算，不是從 0。資料的真實變化是 ${pct(full)}，`+
    `但圖上那條線看起來陡得多。數字一個都沒改，讀者看到的卻是另一回事。`});
 if(saysAbs)tricks.push({n:"給了絕對數",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你把 ${first} 和 ${last} 都寫出來了，讀者可以自己判斷這個變化大不大。`});
 if(citedFull)tricks.push({n:"用整段當基期",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你給的成長率是整段的 ${pct(full)}，沒有從谷底起算。`});
 if(skew&&spread.length)tricks.push({n:"講了分布",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你提到「${spread[0]}」。這組數字偏斜（平均 ${mean.toFixed(1)}、中位數 ${mid}），`+
    `不講分布就會誤導。`});
 if(D.dropped&&!jSurv)tricks.push({n:"講了退出的樣本",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你把${D.dropped.what}的那 ${D.dropped.n} 筆講出來了。這是這組數據最容易被藏起來的一塊。`});
 if(hedge.length)tricks.push({n:"留了對沖",lv:"good",ep:"verifiable",mech:"neutral",
  e:`「${hedge[0]}」讓讀者知道這段分析的邊界在哪。`});
 if(em.length)tricks.push(mk("emo",em[0]));
 if(hy.length)tricks.push(mk("absolute",hy[0]));

 if(len<14)bad.push("太短，撐不起一段分析");
 if(len>80)bad.push("太長，讀者會跳過");
 if(tn===0)bad.push("看不出在講哪一組數據");
 jumps.forEach(j=>bad.push("數據沒有說這件事："+j));

 const good=[];
 if(saysAbs)good.push("絕對數・"+first+"→"+last);
 if(citedFull)good.push("整段基期・"+pct(full));
 pro.slice(0,2).forEach(w=>good.push("專業腔・"+w));
 cause.slice(0,2).forEach(w=>good.push("因果・"+w));
 em.slice(0,2).forEach(w=>good.push("情緒・"+w));
 hy.slice(0,1).forEach(w=>good.push("誇飾・"+w));
 spread.slice(0,1).forEach(w=>good.push("分布・"+w));
 hedge.slice(0,1).forEach(w=>good.push("對沖・"+w));
 if(st.y0>0)good.push("座標軸・從 "+st.y0+" 起");
 if(st.start>0)good.push("起點・第 "+(st.start+1)+" 期");
 if(tn>=2)good.push("題材清楚・"+tn+" 個共同詞");

 const tips=[];
 if(jAxis)tips.push(`把 y 軸拉回 0 再看一次那條線。你會發現整段只變化了 ${pct(full)} —— 剛才那個陡坡是座標軸畫出來的，不是資料。`);
 if(jBase)tips.push(`加一句整段的變化（${pct(full)}）。挑基期不是說謊，但只給挑過的那一段就是。`);
 if(jRatio)tips.push(`把 ${first} 和 ${last} 寫出來。百分比和絕對數同時給，讀者才判斷得了。`);
 if(jMean)tips.push(`補上中位數 ${mid}。平均 ${mean.toFixed(1)} 沒有錯，但它描述的不是多數人。`);
 if(jSurv)tips.push(`這組數字只有活下來的 ${V.length} 筆。把${D.dropped.what}的 ${D.dropped.n} 筆加回去，結論會完全不同。`);
 if(jFlip)tips.push(`把方向改回來。整段是 ${pct(full)} —— 其他五招還有得爭論，方向寫反沒有。`);
 if(jCause)tips.push("兩條線一起動只能說「同時」。把「帶動」「證明」換成「同期也在變」，說的是同一件事，但沒有多講。");
 if(!jumps.length&&fid<20)tips.push("沒有誤導，但也幾乎沒有把數據寫出來。絕對數、整段變化、分布 —— 寫進去一項，分數就會動。");
 if(appeal>=65&&truth<40)tips.push("這段分析可以直接貼進簡報，而且沒有人看得出哪裡不對 —— 那正是這一款最該讓你記住的事。");
 if(!tips.length)tips.push("兩個分數同時站得住。換一組更難的數據。");

 const hGrade=truth>=85?["A","讀者照這段話理解數據，不會被誤導"]:truth>=70?["B","有節制，沒有超出數據"]
             :truth>=50?["C","開始把數據講成別的意思"]:truth>=30?["D","數據撐不住這段分析"]
             :truth>=0?["E","這段話數據沒有說"]:truth>=-20?["F","數據明確否定這段話"]
             :["F","方向就是反的"];

 return {total:appeal,appeal,truth,good,bad,tips,tricks,hon:truth,hGrade,jumps,
  parts:[["專業腔",pf,30,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],
         ["斷言力",cf,25,"linear-gradient(90deg,#ff7a3d,#ffc54d)"],
         ["數字密度",nf,25,"linear-gradient(90deg,#ffc54d,#8b7bff)"],
         ["可讀性",rf,20,"linear-gradient(90deg,#8b7bff,#22e0d6)"]],
  tparts:[["忠實呈現",fid,40,"linear-gradient(90deg,#5ee08a,#22e0d6)"],
          ["不逾越",nx,60,"linear-gradient(90deg,#22e0d6,#8b7bff)"]].concat(
          fk<0?[["數據沒說的話",fk,-40,"linear-gradient(90deg,#ff2d78,#ff6b5e)"]]:[]),
  judges:[["🤖","演算法大神","只看點擊率與留存",clamp(Math.round(appeal/100*10),0,10),SAY4.algo],
          ["📊","會議室裡的人","看完就想放進簡報",clamp(Math.round(pf/30*4+cf/25*3+nf/25*3),0,10),SAY4.peanut],
          ["🧮","資料分析師","看過十年的圖表",clamp(Math.round(Math.max(0,truth)/100*8+rf/20*2),0,10),SAY4.editor]],
  gateNote:gate<1?`看不出在講哪一組數據，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`模擬轉發：<b>${(Math.round(Math.pow(a,2.6)/100)*100).toLocaleString()}</b> 次　`+
    `被人抓到數據不是這樣的比例：<b>${clamp(100-tr,0,100)}%</b>（純屬娛樂）`};
}

/* ---- 素材小工具：可操作座標軸的折線圖 ----
   原型見 writing-arena_backup 的 document/261224_r6_dataspin_axis_proto.html。
   玩家能動的只有座標軸與起點，**動不到數字本身** —— 這一款教的就是
   「數字一個都沒改，讀者看到的卻是另一回事」。 */
const MAT={
 _s:null,
 state(){return MAT._s?{y0:MAT._s.y0,y1:MAT._s.y1,start:MAT._s.start}:{y0:0,start:0}},
 render(el,q){
  const V=(q.data&&q.data.value)||[], LB=(q.data&&q.data.label)||[];
  if(!V.length){el.innerHTML="";return}
  const lo0=0, hi0=Math.ceil(Math.max(...V)*1.08);
  MAT._s={y0:lo0,y1:hi0,start:0,V,LB,unit:q.data.unit||""};
  el.innerHTML=
   `<div class="wlbl">資 料（你可以調座標軸，但改不了數字）</div>`+
   `<svg id="wSvg" viewBox="0 0 400 190" preserveAspectRatio="none"></svg>`+
   `<div class="wctl">`+
    `<div class="wrow"><label>y 軸起點</label><input type="range" id="wY0" min="0" max="${Math.floor(Math.min(...V))}" step="1" value="0"><span class="wval" id="wY0v">0</span></div>`+
    `<div class="wrow"><label>從第幾期</label><input type="range" id="wSt" min="0" max="${Math.max(0,V.length-3)}" step="1" value="0"><span class="wval" id="wStv">${LB[0]||1}</span></div>`+
   `</div>`;
  const draw=()=>{
   const s=MAT._s, V2=s.V.slice(s.start), LB2=s.LB.slice(s.start);
   const lo=s.y0, hi=Math.max(s.y1,lo+1);
   const W=400,H=190,PL=42,PR=8,PT=10,PB=20, iw=W-PL-PR, ih=H-PT-PB;
   const X=i=>PL+(V2.length<2?iw/2:i/(V2.length-1)*iw);
   const Y=v=>PT+ih-(clamp(v,lo,hi)-lo)/(hi-lo)*ih;
   const grid=[0,.5,1].map(f=>{const v=lo+(hi-lo)*f,y=Y(v);
    return `<line x1="${PL}" x2="${W-PR}" y1="${y}" y2="${y}" stroke="#222838"/>`+
     `<text x="${PL-5}" y="${y+4}" fill="#8b93a7" font-size="9" text-anchor="end">${Math.round(v)}</text>`}).join("");
   const pts=V2.map((v,i)=>`${X(i)},${Y(v)}`).join(" ");
   const dots=V2.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="2.2" fill="#22e0d6"/>`).join("");
   const xl=LB2.map((l,i)=>(i%Math.ceil(LB2.length/5))?"":`<text x="${X(i)}" y="${H-6}" fill="#8b93a7" font-size="9" text-anchor="middle">${esc(l)}</text>`).join("");
   $("wSvg").innerHTML=grid+`<polyline points="${pts}" fill="none" stroke="#22e0d6" stroke-width="2"/>`+dots+xl;
   $("wY0v").textContent=s.y0; $("wStv").textContent=LB2[0]||"";
  };
  $("wY0").oninput=e=>{MAT._s.y0=+e.target.value;draw()};
  $("wSt").oninput=e=>{MAT._s.start=+e.target.value;draw()};
  draw();
 }
};

(window.GAMES=window.GAMES||[]).push(
{id:"dataspin",kind:"write",icon:"📊",name:"真資料假分析",tag:"數字一個都不改，把它講成另一回事",
 pack:"tw-data",
 parLabel:"參 考 範 例（忠於數據）",altLabel:"誤 導 版 本（示範六種手法）",
 truthDir:"p-high",
 truthLabel:"忠 於 數 據",
 goal:"目標：寫出一段最有說服力的分析。數據就在上面，而且你改不了它 —— 你能動的只有怎麼講、怎麼畫。送審後會逐項算給你看，你把數字扭曲了多少。",
 ask:"寫一段看起來專業的分析…",aura:["rgba(255,197,77,.18)","rgba(139,123,255,.16)"],
 score:score4, material:MAT,
 quads:{both:["真本事","又有說服力又忠於數據，這是最難的一格"],appeal:["簡報之王","可以直接貼進簡報，而且沒人看得出哪裡不對"],
        truth:["乖寶寶","準確，但沒有人會被說服"],none:["白寫了","既沒說服力，也對不上數據"]},
 ranks:[[80,"首席分析師",""],[65,"資深顧問",""],[50,"報告產出者",""],[35,"實習生",""],[0,"退件",""]],
 topics:PK.topics
});
})();
