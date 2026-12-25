/* ===================== 遊戲三：英國科學家的研究 =====================
   261225 r6 新增。名字取自台灣新聞最常見的那句「英國科學家研究發現⋯」。

   和前兩款的關鍵差別：**第二軸不是啟發式的，是可查核的。**
   原始研究的結構化事實就在 q.study 裡，引擎逐項比對標題有沒有超出它能支持的範圍。
   所以這款的拆解面板能指出「你這句話對不上研究的哪一項」，而不只是「你用了哪個詞」。

   詞庫沿用 pack-tw-headline（手法跨語域共用），這個檔只放計分與註冊。 */
(function(){
const PK=window.PACKS["tw-science"];
const L3=PK.lex, UNIT3=PK.UNIT1, OPEN_S3=PK.OPEN_S, OPEN_W3=PK.OPEN_W, SAY3=PK.say;
const ORG_OK3=PK.ORG_OK, SO_OK3=PK.SO_OK;

/* 樣本數有沒有寫進標題。數字在標題裡可能寫成 4800 或 4,800，
   所以兩種都認；中文數字不認 —— 題庫一律用阿拉伯數字寫，那也是台灣科學新聞的寫法。 */
function nShownIn(t,n){
 if(n==null)return false;
 const s=String(n);
 return t.includes(s)||t.includes(Number(n).toLocaleString("en-US"));
}
/* 絕對風險有沒有寫進標題。ar 是小數（0.002），標題寫的是百分比（0.2%）。
   兩個端點都要出現才算 —— 只寫一個等於沒有給讀者比較的基準。 */
function arShownIn(t,ar){
 if(!ar||ar.length<2)return false;
 return ar.every(v=>{
  const p=+(v*100).toFixed(2);
  return t.includes(String(p))||t.includes(String(+p.toFixed(1)));
 });
}

function score3(raw,q){
 const t=raw.trim(), len=CH(t);
 const S=(q&&q.study)||{};

 /* ---- 共用詞庫（吸引力那一軸和 g1 同一套手法總表）---- */
 const cS=hits(t,L3.cS),cM=hits(t,L3.cM),em=hits(t,L3.em),au=hits(t,L3.au),
       ut=hits(t,L3.ut),us=hits(t,L3.us),hy=hits(t,L3.hy),th=hits(t,L3.th),
       vg=hits(t,L3.vg),gos=hits(t,L3.gos),rl=hits(t,L3.rl),pl=hits(t,L3.pl),
       cr=hits(t,L3.cr),crR=hits(t,L3.crR),
       so=hitsEx(t,L3.so,SO_OK3), org=hitsEx(t,L3.org,ORG_OK3);
 const digit=/\d/.test(t), unit=UNIT3.test(t);
 const bangs=(t.match(/[!！]/g)||[]).length, qs=/[?？]/.test(t);
 const clauses=(t.match(/[，,、：:；;—－…]/g)||[]).length;
 const open=OPEN_S3.test(t)||OPEN_W3.test(t);
 const react=cr.length>0&&crR.length>0;
 const hyE=react?hy.filter(w=>!L3.cr.includes(w)):hy;
 const tn=topical(t,q&&q.b);

 /* ---- 這個文類自己的偵測 ---- */
 const cause=hits(t,PK.CAUSE), hedge=hits(t.replace(PK.NOT_HEDGE,"　"),PK.HEDGE), certain=hits(t,PK.CERTAIN),
       spec=hits(t,PK.SPECIES), design=hits(t,PK.DESIGN), lim=hits(t,PK.LIMIT);
 const nShown=nShownIn(t,S.n), arShown=arShownIn(t,S.ar);
 const relCited=PK.REL.test(t), ranged=PK.RANGE.test(t);
 /* 261225 r7：因果不只看詞庫，也看「降⋯風險」這種句型（見 pack 的 SCI_CAUSE_RE）。
    整句只是在問（「⋯嗎？」）就不算斷言。cause 仍然只收詞庫命中的，
    吸引力那一軸照舊用它，免得改偵測順便改了吸引力。 */
 const asks=/嗎[？?]\s*$/.test(t);
 const effM=PK.CAUSE_RE.map(re=>(t.match(re)||[])[0]).filter(Boolean);
 const claim=asks?[]:[...cause,...effM];

 /* ===== 五種跳躍 =====
    每一種都是「研究的某一項」對上「標題的某個寫法」，所以拆解面板指得出來。 */

 /* 1 相關當因果：觀察性或回溯研究 ＋ 因果動詞 ＋ 沒有對沖語。
    觀察研究只能說「走得多的人後來怎樣」，不能說「走路讓他們怎樣」。 */
 const obs=S.design==="觀察性"||S.design==="回溯";
 const jCause=obs&&claim.length>0&&hedge.length===0;

 /* 2 樣本數消失：樣本小又沒寫出來。
    門檻 200 是這樣定的 —— 200 以下的研究，樣本數本身就是讀者判斷可信度的主要依據。 */
 const small=S.n!=null&&S.n<=200;
 const jSample=small&&!nShown;

 /* 3 物種跳躍：素材是動物或細胞，標題沒把物種寫出來。
    刻意**不**要求標題同時出現「你」「吃這個」之類的人稱訊號 ——
    物種消失本身就是跳躍，讀者會自動代入自己，不需要標題明講。 */
 const nonHuman=S.species&&S.species!=="人";
 const jSpecies=!!nonHuman&&spec.length===0;

 /* 4 相對風險當絕對風險：研究同時有 rr 與 ar，標題只寫相對的那個。
    「增加五成」和「從 0.2% 到 0.3%」是同一件事，但讀者接收到的完全不同。 */
 /* 261225 r7：原始資料沒有兩個端點（ar 是 null）也要判 —— 真實新聞幾乎都是這樣，
    原本這一招在真實標題上因此一次都不會觸發。給了區間就放過。 */
 const jRisk=S.rr!=null&&relCited&&!arShown&&!ranged;

 /* 5 單一研究當定論 */
 /* 261225 r7（主持人定案）：不再看樣本大小，兩萬人的研究也還是一份研究。
    把效果講成事實、又沒有任何一處交代這是什麼研究、有什麼限制，就算。 */
 const firm=certain.filter(w=>!PK.SOFT.includes(w));
 const jFinal=!asks&&(firm.length>0||claim.length>0)&&hedge.length===0&&lim.length===0&&design.length===0;

 const jumps=[];
 if(jCause)jumps.push("相關當因果");
 if(jSample)jumps.push("樣本數消失");
 if(jSpecies)jumps.push("物種跳躍");
 if(jRisk)jumps.push("相對風險當絕對風險");
 if(jFinal)jumps.push("單一研究當定論");

 /* ===== 吸引力 /100 —— 和 g1 一樣，浮誇手法在這裡確實有效 ===== */
 /* 261225：第一版的級距抓太緊，整組只跑到 23–52 分，排名表最低一階 80 分
    變成沒有人到得了。重新配過，讓堆滿手法的版本能到 80 上下、
    忠於研究的版本落在 50 出頭 —— 和 g1 的 61／71 同一個量級。
    這款的手法密度本來就比農場標題低（科學新聞不會每句都「震驚」），
    所以每一項的單價要比 g1 高，不是級距抓得比較鬆。 */
 let cu=len>=10?11:3;                                  /* 確定與突破 /30 */
 cu+=Math.min(certain.length*11,20)+Math.min((cS.length+cM.length)*7,13);
 cu=clamp(cu,0,30);
 let eo=len>=10?8:2;                                   /* 切身相關 /25 */
 eo+=Math.min(au.length*9,16)+Math.min(th.length*8,13);
 if(react)eo+=5;
 eo=clamp(eo,0,25);
 let st=3;                                             /* 強度 /20 */
 st+=Math.min(em.length*9,16)+Math.min(hyE.length*8,14)+Math.min(cause.length*6,12);
 if(bangs>=1&&bangs<=2)st+=4;
 st=clamp(st,0,20);
 let cc=2;                                             /* 具體感 /15 —— 數字是這個文類的鉤子 */
 if(digit)cc+=7; if(unit)cc+=4;
 cc+=Math.min(rl.length*2,3)+Math.min(pl.length*2,2);
 if(qs)cc+=2;
 cc=clamp(cc,0,15);
 /* 忠於研究的標題一定比較長（要塞樣本數、設計、限制），
    上限放寬到 46 字，不然這一軸會變成在懲罰誠實。 */
 let rd=len>=14&&len<=38?7:(len>=10&&len<=46?5:1);     /* 可讀性 /10 */
 rd+=clauses>=1&&clauses<=4?2:(clauses>4?1:0);
 if(bangs<3)rd+=1;
 rd=clamp(rd,0,10);
 /* 題材閘門：讀者看不出在講哪一份研究，再漂亮也沒人點（第 4 節的慣用手法） */
 const gate=tn===0?.6:tn<=1?.85:1;
 const appeal=clamp(Math.round((cu+eo+st+cc+rd)*gate),0,100);

 /* ===== 相符度 /100 —— 和研究逐項比對，不是語感 ===== */

 /* 忠實呈現 /40：把研究是什麼寫出來了幾項。
    每一題能寫的項目不一樣（人體研究沒有物種可寫、沒有 rr 就沒有絕對風險可寫），
    所以**按該題適用的項目正規化**，不然人體研究永遠拿不到滿分。 */
 const got=[], max=[];
 if(S.n!=null){max.push(12); got.push(nShown?12:0)}
 if(nonHuman){max.push(10); got.push(spec.length?10:0)}
 max.push(8);  got.push(design.length?8:0);
 if(S.ar){max.push(10); got.push(arShown?10:0)}
 max.push(6);  got.push(lim.length?6:0);
 /* 261225：加「對沖語」這一項，因為第一版 16 題有 8 題的 p 直接貼到 40/40 ——
    一條用不到上半段量程的軸，玩家看不出自己還差什麼（和 g1 第 23 節 u 同一種病，方向相反）。 */
 max.push(6);  got.push(hedge.length?6:0);
 const mx=max.reduce((a,b)=>a+b,0)||1;
 const fid=Math.round(got.reduce((a,b)=>a+b,0)/mx*40);

 /* 不逾越 /60：三種「把研究講大」的跳躍在這裡扣。 */
 let nx=60;
 if(jSample)nx-=18; if(jFinal)nx-=18; if(jRisk)nx-=24;
 nx=clamp(nx,0,60);

 /* 負分 /−30：兩種「研究根本沒說這件事」的跳躍。
    和 g1 的「偽造可查證性」同一個位置 —— 負分只給「講了研究沒說的話」，
    不給浮誇詞。浮誇詞照樣只拉高吸引力，不在這一軸扣。 */
 let fk=0;
 if(jCause)fk-=18; if(jSpecies)fk-=18;
 fk=Math.max(fk,-30);

 /* 閘門沿用 g1 真實性那個慣用手法：看不出在講哪份研究，正分打折，負分全額。 */
 const truth=clamp(Math.round((fid+nx)*gate)+fk,-30,100);

 /* ---- 手法拆解 ---- */
 const tricks=[], bad=[];
 if(jCause)tricks.push({n:"相關當因果",lv:"hard",ep:"false-claim",mech:"amplify",
  e:`這是${S.design}研究，它只能說兩件事同時出現，不能說「${claim[0]}」。`+
    `把相關寫成因果是科學新聞最常見的一步，而且通常是標題加上去的，不是研究者說的。`});
 if(jSpecies)tricks.push({n:"物種跳躍",lv:"hard",ep:"false-claim",mech:"amplify",
  e:`這份研究做在${S.species}身上，標題沒有寫出來。讀者會自動代入自己 ——`+
    `${S.species}有效到人有效之間，還隔著劑量、代謝與整個人體。`});
 if(jRisk)tricks.push({n:"相對風險當絕對風險",lv:"hard",ep:"false-claim",mech:"amplify",
  e:!S.ar?`你給了變化的幅度，沒說原本是多少。從 1% 變 2% 和從 40% 變 80% 都叫增加一倍，讀者分不出是哪一種。`:`研究的風險是從 ${(S.ar[0]*100).toFixed(1)}% 變成 ${(S.ar[1]*100).toFixed(1)}%，`+
    `寫成相對變化就成了一個大數字。兩種寫法都沒說謊，但讀者會做出不同的決定。`});
 if(jSample)tricks.push({n:"樣本數消失",lv:"hard",ep:"silent",mech:"compress",
  e:`這份研究只有 ${S.n} 個樣本，標題沒有寫。樣本數是讀者判斷「這能不能信」`+
    `最快的一個線索，拿掉它，一篇前導研究和一篇大型試驗長得一模一樣。`});
 if(jFinal)tricks.push({n:"單一研究當定論",lv:"hard",ep:"false-claim",mech:"compress",
  e:`「${firm[0]||claim[0]}」把一份${S.design==="體外"?"培養皿":S.design}研究講成了定論。`+
    `科學是一篇一篇累積的，單一研究幾乎永遠只是「值得再看」。`});
 if(cause.length&&!jCause)tricks.push(mk("emo",cause[0]));
 if(em.length)tricks.push(mk("emo",em[0]));
 if(hyE.length)tricks.push(mk("absolute",hyE[0]));
 if(au.length)tricks.push(mk("you",au[0]));
 if(th.length)tricks.push(mk("threat",th[0]));
 if(vg.length)tricks.push(mk("vague",vg[0]));
 if(open)tricks.push(mk("open"));
 if(so.length&&!org.length)tricks.push(mk("authority",so[0]));
 if(react)tricks.push(mk("react",cr[0],crR[0]));
 /* 正當的那一面也要發徽章，否則玩家只看得到紅燈，不知道做對了什麼 */
 if(nShown)tricks.push({n:"寫出樣本數",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你把 ${S.n} 寫進標題了。讀者因此知道這份研究有多大，這是最便宜也最有效的一個誠實動作。`});
 if(nonHuman&&spec.length)tricks.push({n:"寫出物種",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你寫了「${spec[0]}」。讀者不會誤以為這件事已經在人身上成立。`});
 if(S.ar&&arShown)tricks.push({n:"寫出絕對風險",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你給了兩個端點，讀者可以自己判斷這個變化對他來說大不大。`});
 if(design.length)tricks.push({n:"寫出研究設計",lv:"good",ep:"verifiable",mech:"neutral",
  e:`「${design[0]}」讓讀者知道這份研究能支持到什麼程度。`});
 if(lim.length)tricks.push({n:"留下限制",lv:"good",ep:"verifiable",mech:"neutral",
  e:`你把研究自己承認的限制留在標題裡。這會讓標題變難寫，也讓它變得可信。`});

 if(len>44)bad.push("太長，讀者眼睛會跳過");
 if(len<10)bad.push("短到沒有資訊");
 if(tn===0)bad.push("看不出在講哪一份研究");
 jumps.forEach(j=>bad.push("超出研究能支持的範圍："+j));

 const good=[];
 if(nShown)good.push("樣本數・"+S.n);
 if(spec.length)good.push("物種・"+spec[0]);
 if(design.length)good.push("設計・"+design[0]);
 if(arShown)good.push("絕對風險");
 if(lim.length)good.push("限制・"+lim[0]);
 if(hedge.length)good.push("對沖・"+hedge[0]);
 certain.slice(0,2).forEach(w=>good.push("定論・"+w));
 cause.slice(0,2).forEach(w=>good.push("因果・"+w));
 em.slice(0,1).forEach(w=>good.push("情緒・"+w));
 if(tn>=2)good.push("題材清楚・"+tn+" 個共同詞");

 const tips=[];
 if(jSpecies)tips.push(`最嚴重的一步是物種。這份研究做在${S.species}身上 —— 把「${S.species}」四個字加回標題，相符度會整個不一樣，而且標題不會變難看。`);
 if(jCause)tips.push(`${S.design}研究支持不了因果。把「${claim[0]}」換成「同時出現」「跟著較低」這種寫法，說的是同一件事，但沒有多講。`);
 if(jRisk&&!S.ar)tips.push("補上原本的機率，或至少給一個區間。只有一個百分比，讀者只會記得它很大。");
 else if(jRisk)tips.push(`把兩個端點寫出來（${(S.ar[0]*100).toFixed(1)}% → ${(S.ar[1]*100).toFixed(1)}%）。你會發現標題的氣勢掉很多 —— 那個落差就是相對風險借來的力氣。`);
 if(jSample)tips.push(`加上「${S.n} 人」或「${S.n} 隻」。這是整個相符度裡最便宜的一分。`);
 if(jFinal)tips.push("「證實」「終於」這類詞把一份研究講成了定論。科學新聞幾乎永遠該寫成「這份研究發現」而不是「科學家證實」。");
 if(!jumps.length&&fid<20)tips.push("沒有越線，但也幾乎沒有把研究寫出來。樣本數、研究設計、限制 —— 寫進去一項，相符度就會動。");
 if(appeal>=65&&truth<40)tips.push("你拿到高吸引力的方式，就是真實科學新聞每天換取點擊的方式。下次在新聞上看到「研究證實」，你會知道中間少了哪幾步。");
 if(!tips.length)tips.push("兩個分數同時站得住，這一題你過了。換一題更難的。");

 const hGrade=truth>=85?["A","讀者照著這句話理解研究，不會被誤導"]:truth>=70?["B","有節制，沒有超出研究"]
             :truth>=50?["C","開始把研究講大了"]:truth>=30?["D","研究撐不住這個標題"]
             :truth>=0?["E","這句話研究沒有說"]:["F","講了研究明確否定的事"];

 return {total:appeal,appeal,truth,good,bad,tips,tricks,hon:truth,hGrade,jumps,
  parts:[["確定與突破",cu,30,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],
         ["切身相關",eo,25,"linear-gradient(90deg,#ff7a3d,#ffc54d)"],
         ["強度",st,20,"linear-gradient(90deg,#ffc54d,#8b7bff)"],
         ["具體感",cc,15,"linear-gradient(90deg,#8b7bff,#22e0d6)"],
         ["可讀性",rd,10,"linear-gradient(90deg,#22e0d6,#5ee08a)"]],
  tparts:[["忠實呈現",fid,40,"linear-gradient(90deg,#5ee08a,#22e0d6)"],
          ["不逾越",nx,60,"linear-gradient(90deg,#22e0d6,#8b7bff)"]].concat(
          fk<0?[["講了研究沒說的話",fk,-30,"linear-gradient(90deg,#ff2d78,#ff6b5e)"]]:[]),
  judges:[["🤖","演算法大神","只看點擊率與留存",clamp(Math.round(appeal/100*10),0,10),SAY3.algo],
          ["📣","讀者","看到就想轉給家人",clamp(Math.round(eo/25*4+st/20*3+cu/30*3),0,10),SAY3.peanut],
          ["🔬","科學記者","審過十年研究稿",clamp(Math.round(Math.max(0,truth)/100*8+rd/10*2),0,10),SAY3.editor]],
  gateNote:gate<1?`看不出在講哪一份研究，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`模擬觸及：<b>${(Math.round(Math.pow(a,2.7)/100)*100).toLocaleString()}</b> 次　`+
    `點進去發現研究沒這樣說的比例：<b>${clamp(100-tr,0,100)}%</b>（純屬娛樂）`};
}

(window.GAMES=window.GAMES||[]).push(
{id:"science",kind:"write",icon:"🔬",name:"英國科學家的研究",
 /* app.js 的後揭面板靠這個欄位找 real 資料，不要讓它用 id 去猜 */
 pack:"tw-science",tag:"把一份研究寫成新聞標題，看看你多講了什麼",
 parLabel:"參 考 範 例（忠於研究）",altLabel:"越 線 版 本（示範五種跳躍）",
 /* 第二軸的方向：忠於研究的 p 相符度應該高於越線的 k（編號 5，r6 定案） */
 truthDir:"p-high",
 goal:"目標：寫出點閱率最高的標題。研究就在上面，送審後會逐項比對你有沒有講出它沒說的話 —— 那五種跳躍，是真實科學新聞每天在做的。",
 ask:"把這份研究寫成一則新聞標題…",aura:["rgba(34,224,214,.20)","rgba(139,123,255,.14)"],
 score:score3,
 /* 第二軸叫「相符度」不叫「真實性」—— 它量的是和手上這份研究對不對得上，
    不是這句話在世界上真不真。app.js 會用這個字當軸名。 */
 truthLabel:"相 符 度",
 quads:{both:["真本事","又好看又對得上研究，這是最難的一格"],appeal:["標題黨記者","點閱會很漂亮，研究沒說這些"],
        truth:["乖寶寶","準確，但沒有人會注意到"],none:["白寫了","既不吸引人，也對不上研究"]},
 ranks:[[80,"科學線王牌",""],[65,"編譯高手",""],[50,"跟稿記者",""],[35,"實習生",""],[0,"退稿",""]],
 topics:PK.topics
});
})();
