const GAMES=window.GAMES||[];

/* ===================== 狀態 ===================== */
let G=GAMES[0], CAT="全部", S={queue:[],i:0,total:0,results:[],text:"",shown:null};
const cats=()=>["全部",...[...new Set(G.topics.map(t=>t.c))]];
const poolIdx=()=>G.topics.map((t,i)=>i).filter(i=>CAT==="全部"||G.topics[i].c===CAT);

/* 261223 r5：獨立頁面之後，遊戲頁一頁只載一款，沒有卡片列 ——
   卡片列是入口頁的事，而入口頁讀不到 GAMES（它不載任何遊戲檔），
   清單由 Hugo 從 content 的 front matter 產生。所以這裡要容許元素不存在。 */
function drawGames(){
 const el=$("games"); if(!el)return;
 el.innerHTML=GAMES.map(g=>`<button class="gcard${g.id===G.id?" on":""}" data-g="${g.id}">
  <span class="gi">${g.icon}</span><span style="flex:1;min-width:0">
  <span class="gt">${esc(g.name)}${g.fresh?'<span class="new">NEW</span>':""}</span>
  <span class="gg">${esc(g.tag)}</span></span></button>`).join("");
}
function drawCats(){
 $("cats").innerHTML=cats().map(c=>`<button class="cat${c===CAT?" on":""}" data-c="${esc(c)}">${esc(c)}<span style="opacity:.45;font-size:11px;margin-left:5px">${c==="全部"?G.topics.length:G.topics.filter(t=>t.c===c).length}</span></button>`).join("");
}
function setGame(id,keep){
 const g=GAMES.find(x=>x.id===id); if(!g)return;
 G=g; CAT="全部";
 document.body.style.setProperty("--aura1",g.aura[0]); document.body.style.setProperty("--aura2",g.aura[1]);
 $("input").placeholder=g.ask; $("gGoal").textContent=g.goal;
 drawGames(); drawCats();
 if(!keep)newRound();
 renderStats();
}
function newRound(){
 let p=poolIdx(); if(!p.length){CAT="全部";p=poolIdx();drawCats()}
 S={queue:shuffle(p).slice(0,Math.min(5,p.length)),i:0,total:0,results:[],text:"",shown:null};
 render();
}
function render(){
 const q=G.topics[S.queue[S.i]]; if(!q)return;
 $("qBrief").textContent=q.b; $("qFormat").textContent=q.f; $("qCat").textContent=q.c;
 $("qDiff").textContent="難度 "+"★".repeat(q.d)+"☆".repeat(3-q.d);
 $("qHint").textContent="提示："+q.h;
 $("progPill").textContent=`第 ${S.i+1} / ${S.queue.length} 題`;
 $("totalPill").textContent="總分 "+S.total;
 $("input").value=S.text; count();
 if(S.shown)paint(S.shown,q); else{$("result").classList.remove("on");$("editCard").style.display=""}
}
/* 261223 r4b：kind 決定介面與統計怎麼分派（write 寫作題／choice 選擇題／config 配置題）。
   沒有這個欄位，詩詞作家那款的邏輯會漏回這支檔案 —— 那正是 RULES 第 2 節禁止的事。
   目前只有 write 有實作，其餘先走同一條路並在主控台留話，等各自的介面進來。 */
const KIND=()=>G.kind||"write";
function count(){const n=CH($("input").value.trim());const c=$("cnt");c.textContent=n+" 字";
 c.className="cnt num"+(G.id==="clickbait"&&n>42?" warn":"");$("btnGo").disabled=n<4}

function paint(r,q){
 $("editCard").style.display="none";
 const col=v=>v>=65?"var(--ok)":v>=40?"var(--gold)":"var(--bad)";
 $("apNum").textContent=r.appeal; $("apNum").style.color=col(r.appeal);
 $("trNum").textContent=r.truth;  $("trNum").style.color=col(r.truth);
 $("apLbl").textContent=(r.appealName||"吸引力").split("").join(" ");
 $("trLbl").textContent=(r.honName||"真實性").split("").join(" ");
 const qk=r.appeal>=65&&r.truth>=65?"both":r.appeal>=65?"appeal":r.truth>=65?"truth":"none";
 const rk=G.quads[qk];
 $("rankT").textContent=rk[0]; $("rankS").textContent=rk[1];
 $("rankT").style.color=qk==="both"?"var(--gold)":qk==="appeal"?"var(--hot)":qk==="truth"?"var(--cy)":"var(--dim)";
 $("gnote").textContent=r.gateNote||"";
 $("yours").textContent=r.text;
 $("bars").innerHTML=r.parts.map(d=>`<div class="bar"><span>${d[0]}</span><div class="track"><div class="fill" style="background:${d[3]}"></div></div><span class="num">${d[1]}/${d[2]}</span></div>`).join("");
 requestAnimationFrame(()=>[...document.querySelectorAll("#bars .fill")].forEach((f,i)=>f.style.width=(r.parts[i][1]/r.parts[i][2]*100)+"%"));
 $("chips").innerHTML=(r.good.map(g=>`<span class="chip p">${esc(g)}</span>`).join("")+r.bad.map(b=>`<span class="chip n">${esc(b)}</span>`).join(""))||`<span class="chip">沒有偵測到任何技巧</span>`;
 $("reach").innerHTML=r.foot(r.appeal,r.truth);

 const lvc={good:"var(--ok)",soft:"var(--gold)",hard:"var(--bad)"};
 const hc=r.hon>=70?"var(--ok)":r.hon>=40?"var(--gold)":"var(--bad)";
 $("honG").textContent=r.hGrade[0];
 $("honG").style.cssText="width:46px;height:46px;flex:0 0 46px;border-radius:12px;display:grid;place-items:center;font-size:23px;font-weight:900;font-family:var(--mono);background:color-mix(in srgb,"+hc+" 14%,transparent);color:"+hc+";border:1px solid color-mix(in srgb,"+hc+" 40%,transparent)";
 $("honT").textContent=r.honName||"誠信度";
 $("honS").textContent=r.hGrade[1];
 $("honN").textContent=r.hon+" / 100";
 /* 261223 r4b：負分項（待判斷 4a 的「偽造可查證性」）滿格是 -30，
    所以 d[1]/d[2] 仍然是 0–1 的比例；但刻度只印扣了幾分，不印「-12/-30」。 */
 /* 261224：真實性的拆解會帶負分項（例如「偽造可查證性」−30，用負的 max 當標記）。
    舊版連負分也畫成「從左邊長出來的一條」，−30 觸底時整條填滿 ——
    和正分拉滿只差一個顏色，看起來像拿了高分。
    改成共用一條零線的發散長條：正分從零往右長，負分從零往左長。
    零線位置由這一組的最大負值與最大正值的比例決定（例如 30 與 40 → 43%）。
    沒有負分項時 z=0，.diverge 不掛上去，畫法和以前逐像素相同。 */
 const tp=r.tparts||[];
 const negMax=Math.max(0,...tp.filter(d=>d[2]<0).map(d=>Math.abs(d[2])));
 const posMax=Math.max(0,...tp.filter(d=>d[2]>0).map(d=>d[2]));
 const z=(negMax&&posMax)?negMax/(negMax+posMax)*100:0;
 $("tbars").innerHTML=tp.map(d=>{
  const neg=d[2]<0, frac=Math.max(0,Math.min(1,d[1]/d[2]));
  const w=neg?frac*z:frac*(100-z), left=neg?z-w:z;
  return `<div class="bar"><span>${d[0]}</span>`+
   `<div class="track${z?" diverge":""}">`+
   (z?`<i class="zero" style="left:${z}%"></i>`:"")+
   `<div class="fill" style="background:${d[3]};left:${left}%;width:${w}%"></div>`+
   `</div><span class="num">${neg?d[1]:d[1]+"/"+d[2]}</span></div>`;
 }).join("");
 $("trickList").innerHTML=r.tricks.length
  ? r.tricks.map(k=>`<div class="tk"><div class="tkd" style="background:${lvc[k.lv]}"></div><div><div class="tkn" style="color:${lvc[k.lv]}">${esc(k.n)}</div><div class="tke">${esc(k.e)}</div></div></div>`).join("")
  : `<div class="tke" style="padding:10px 0">沒有偵測到明顯的手法。</div>`;
 $("xnote").textContent=G.id==="clickbait"
  ? "🔴 操弄　🟡 技巧　🟢 正當資訊。上面的總分只算流量表現，誠信度不扣分 —— 因為在真實世界裡，它也不扣分。這就是為什麼你每天看到的標題長這樣。"
  : "🔴 讓資訊消失的手法　🟡 修飾　🟢 還留著的資訊。這些句型每天出現在公告、財報和新聞稿裡，看懂了就能一眼認出對方在閃避什麼。";
 $("judges").innerHTML='<div class="lbl">評 審 席</div>'+r.judges.map(j=>{
  const sc=j[3], col=sc>=7?"var(--ok)":sc>=4?"var(--gold)":"var(--bad)";
  return `<div class="judge"><div class="ava">${j[0]}</div><div style="flex:1;min-width:0"><div class="jname">${esc(j[1])}<span class="jrole">${esc(j[2])}</span><span class="jscore" style="color:${col}">${sc}/10</span></div><div class="jsay">「${esc(pick(j[4][band(sc)]))}」</div></div></div>`;
 }).join("");
 $("tips").innerHTML=r.tips.slice(0,4).map(t=>`<div class="tip"><i>▸</i><span>${esc(t)}</span></div>`).join("");
 const pr=G.score(q.p,q), ar=G.score(q.k,q);
 const line=(r)=>`${r.total} 分　${r.honName||"誠信度"} ${r.hGrade[0]}（${r.hon}）　${r.parts.map(p=>p[0]+" "+p[1]).join(" · ")}`;
 $("parAL").textContent=G.parLabel; $("parT").textContent=q.p; $("parS").textContent=line(pr);
 $("parBL").textContent=G.altLabel; $("altT").textContent=q.k; $("altS").textContent=line(ar);
 $("btnNext").textContent=S.i>=S.queue.length-1?"看總成績":"下一題";
 $("result").classList.add("on");
 $("result").scrollIntoView({behavior:"smooth",block:"start"});
}

function submit(){
 const raw=$("input").value.trim(); if(CH(raw)<4)return;
 const q=G.topics[S.queue[S.i]], r=G.score(raw,q);
 r.text=raw; r.q=q.b; S.shown=r; S.text=raw; S.total+=r.total; S.results.push(r);
 $("totalPill").textContent="總分 "+S.total;
 save(r); recordPlay(r); paint(r,q); snap();
}
function next(){ if(S.i>=S.queue.length-1)return endRound();
 S.i++; S.text=""; S.shown=null; render(); snap(); $("qCard").scrollIntoView({behavior:"smooth",block:"start"}) }
function retry(){ if(S.shown){S.total-=S.shown.total;S.results.pop()} S.shown=null;S.text="";render();$("input").focus();snap() }
function endRound(){
 const avg=Math.round(S.total/Math.max(1,S.queue.length)), rk=G.ranks.find(x=>avg>=x[0]);
 $("endT").textContent=G.name+"：一輪結束";
 $("endS").textContent=`${S.queue.length} 題　平均吸引力 ${avg}　平均真實性 ${Math.round(S.results.reduce((a,r)=>a+(r.truth||0),0)/Math.max(1,S.results.length))}`;
 $("endG").textContent=rk[1]; $("endG").style.color=avg>=75?"var(--gold)":avg>=45?"var(--cy)":"var(--dim)";
 $("endBreak").innerHTML=S.results.map((r,i)=>lrow(i,r.text,esc(r.q),r.total)).join("");
 $("mEnd").classList.add("on");
}

/* ===================== 本機紀錄 ===================== */
const KEY=g=>"arena.board."+g, OPT="arena.share.v1";
function load(g){try{return JSON.parse(localStorage.getItem(KEY(g||G.id))||"[]")}catch(e){return[]}}
function save(r){try{const b=load();b.push({t:r.text,q:r.q,s:r.total,at:Date.now()});b.sort((a,c)=>c.s-a.s);localStorage.setItem(KEY(G.id),JSON.stringify(b.slice(0,20)))}catch(e){}}

/* ===================== 跨使用者統計 ===================== */
let DB=null,USER=null,ME=null,ALL=[],SHARE=false,loadTimer=null;
const BK=s=>Math.min(9,Math.floor(s/10));
const blank=()=>({plays:0,sum:0,best:0,hist:Array(10).fill(0),bestText:"",bestQ:""});
const setConn=(live,t)=>{$("dot").className="dot"+(live?" live":"");$("connTxt").textContent=t};
const note=t=>{$("statsNote").textContent=t};
function gstat(doc,gid){const g=doc&&doc.g&&doc.g[gid];if(!g)return blank();
 return {plays:+g.plays||0,sum:+g.sum||0,best:+g.best||0,
  hist:Array.isArray(g.hist)&&g.hist.length===10?g.hist.map(n=>+n||0):Array(10).fill(0),
  bestText:typeof g.bestText==="string"?g.bestText:"",bestQ:typeof g.bestQ==="string"?g.bestQ:""}}
const mydoc=()=>ALL.find(x=>x.id===ME)||null;

/* ---- Supabase 設定讀自 config.js；沒填就自動用本機模式 ---- */
const _CFG=(typeof window!=="undefined"&&window.ARENA_CONFIG)||{};
const SUPA_URL=_CFG.SUPA_URL||"";
const SUPA_KEY=_CFG.SUPA_KEY||"";
let SB=null;

(async function boot(){
 try{SHARE=localStorage.getItem(OPT)==="1"}catch(e){}
 $("optShare").checked=SHARE;
 /* 261224：未上線的遊戲（front matter 的 live: false）不連線、不寫統計。
    r5 把 window.LIVE 放進模板卻沒有任何一支 JS 讀它，旗標等於沒作用 ——
    八股文那頁送審照樣會寫進 Supabase 的 baguwen 鍵。這裡補上。
    走的是和「沒有 config」完全相同的本機模式路徑，那條路徑已經驗過；
    recordPlay 也有 if(!DB||!ME)return 擋著，連不上就不會寫。
    嚴格比對 ===false，所以沒有帶旗標的舊頁面行為不變。 */
 if(window.LIVE===false){
   setConn(false,"這款還在重做，分數只存在這台裝置，不計入全站統計");renderStats();return}
 if(!SUPA_URL||!SUPA_KEY||!window.supabase){
   setConn(false,"本機模式：分數只存在這台裝置，沒有跨使用者統計");renderStats();return}
 try{
   SB=window.supabase.createClient(SUPA_URL,SUPA_KEY);
   let {data:{session}}=await SB.auth.getSession();
   if(!session){const r=await SB.auth.signInAnonymously(); session=r.data&&r.data.session}
   ME=session&&session.user?session.user.id:null;
   if(!ME){setConn(false,"本機模式：無法建立匿名身分");renderStats();return}
   DB=true; setConn(true,"已連線：你的分數會計入全站匿名統計");
   await pull();
   setInterval(pull,30000);
 }catch(e){DB=null;setConn(false,"本機模式：統計服務連不上");renderStats()}
})();

async function pull(){
 if(!SB)return;
 try{
   const {data,error}=await SB.from("players").select("uid,g").limit(1000);
   if(error)throw error;
   ALL=(data||[]).map(r=>({id:r.uid,g:r.g||{}}));
   note(""); renderStats();
 }catch(e){note("全站數據讀取失敗，以下只顯示本機紀錄。")}
}

function renderStats(){
 const hist=Array(10).fill(0); let plays=0,sum=0,best=0,users=0;
 if(DB){for(const d of ALL){const g=gstat(d,G.id); if(!g.plays)continue;
   users++;plays+=g.plays;sum+=g.sum;best=Math.max(best,g.best);for(let i=0;i<10;i++)hist[i]+=g.hist[i]}}
 else{const b=load();users=b.length?1:0;plays=b.length;sum=b.reduce((a,x)=>a+x.s,0);
   best=b.reduce((a,x)=>Math.max(a,x.s),0);b.forEach(x=>hist[BK(x.s)]++)}
 $("sUsers").textContent=users||"—"; $("sPlays").textContent=plays||"—";
 $("sAvg").textContent=plays?Math.round(sum/plays):"—"; $("sBest").textContent=best||"—";
 const mine=DB?gstat(mydoc(),G.id).best:(load()[0]?.s||0), myB=mine?BK(mine):-1, mx=Math.max(1,...hist);
 $("hist").innerHTML=hist.map((n,i)=>`<div class="hb${i===myB?" me":""}" style="height:${Math.max(2,Math.round(n/mx*100))}%" title="${i*10}–${i===9?100:i*10+9} 分：${n} 篇"></div>`).join("");
 $("hax").innerHTML=hist.map((n,i)=>`<span>${i*10}</span>`).join("");
 if(plays&&mine){let below=0;for(let i=0;i<myB;i++)below+=hist[i];
  $("pc").innerHTML=`你在「${esc(G.name)}」的最佳 <b>${mine}</b> 分，贏過約 <b>${Math.round(below/plays*100)}%</b> 的作品。`}
 else $("pc").textContent="寫完第一題，這裡就會出現你的位置。";
}

async function recordPlay(r){
 if(!DB||!ME)return;
 const doc=mydoc(), b=gstat(doc,G.id), hist=b.hist.slice(); hist[BK(r.total)]++;
 const entry={plays:b.plays+1,sum:b.sum+r.total,best:Math.max(b.best,r.total),hist};
 if(SHARE){ if(r.total>=b.best){entry.bestText=r.text.slice(0,70);entry.bestQ=r.q.slice(0,40)}
   else if(b.bestText){entry.bestText=b.bestText;entry.bestQ=b.bestQ} }
 const g=Object.assign({},doc?doc.g:{}); g[G.id]=entry;
 try{const {error}=await SB.from("players").upsert({uid:ME,g,updated_at:new Date().toISOString()},{onConflict:"uid"});
  if(error)throw error; const me=ALL.find(x=>x.id===ME); if(me)me.g=g; else ALL.push({id:ME,g}); renderStats()}
 catch(e){note("這一筆沒有計入全站統計。")}
}

/* ===================== 排行榜 ===================== */
const lrow=(i,txt,sub,sc)=>`<div class="lrow"><span class="pos">${i+1}</span><span class="txt">${esc(txt)}<small>${sub}</small></span><span class="sc" style="color:${sc>=70?"var(--ok)":sc>=45?"var(--gold)":"var(--bad)"}">${sc}</span></div>`;
async function board(){
 $("mBoard").classList.add("on");
 $("boardT").textContent=G.name+" 名人堂";
 $("boardS").textContent=DB?"全站排行，只顯示玩家自願公開的作品":"只存在這台裝置的瀏覽器裡";
 if(DB){
  const rows=ALL.map(d=>({id:d.id,...gstat(d,G.id)})).filter(p=>p.best>0).sort((a,c)=>c.best-a.best).slice(0,10);
  $("boardList").innerHTML=rows.length?rows.map((x,i)=>lrow(i,x.bestText||"（這位玩家沒有公開作品）",`<span class="who"></span>${x.bestQ?" · "+esc(x.bestQ):""}`,x.best)).join(""):`<div class="empty">還沒有人留下紀錄。</div>`;
  const els=[...document.querySelectorAll("#boardList .who")];
  const ps={};
  els.forEach((el,i)=>{const r=rows[i];el.textContent=r&&r.bestText?(ps[r.id]?.name||"某位玩家"):"匿名"});
 }else{
  const b=load();
  $("boardList").innerHTML=b.length?b.slice(0,10).map((x,i)=>lrow(i,x.t,esc(x.q),x.s)).join(""):`<div class="empty">還沒有紀錄，先寫一題吧。</div>`;
 }
}

/* ===================== 綁定 ===================== */
const _games=$("games");
if(_games)_games.onclick=e=>{const b=e.target.closest(".gcard");if(!b)return;
 setGame(b.dataset.g);window.scrollTo({top:0,behavior:"smooth"});snap()};
$("cats").onclick=e=>{const b=e.target.closest(".cat");if(!b)return;
 CAT=b.dataset.c;drawCats();newRound();snap();window.scrollTo({top:0,behavior:"smooth"})};
$("btnGo").onclick=submit; $("btnNext").onclick=next; $("btnRetry").onclick=retry;
$("btnSkip").onclick=()=>{const alt=shuffle(poolIdx()).find(i=>!S.queue.includes(i));
 if(alt!=null)S.queue[S.i]=alt;S.text="";S.shown=null;render();snap()};
$("input").addEventListener("input",()=>{S.text=$("input").value;count()});
$("input").addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter")submit()});
$("btnBoard").onclick=board; $("boardClose").onclick=()=>$("mBoard").classList.remove("on");
$("optShare").onchange=e=>{SHARE=e.target.checked;try{localStorage.setItem(OPT,SHARE?"1":"0")}catch(x){}};
$("endAgain").onclick=()=>{$("mEnd").classList.remove("on");newRound();snap();window.scrollTo({top:0,behavior:"smooth"})};
/* 261223 r5：獨立頁面之後輪播沒有意義（一頁一款），模板改成輸出一個
   「回入口」的連結取代這顆按鈕，所以它在遊戲頁是不存在的。
   單頁多款的舊版仍然可用 —— 元素在就照舊輪播。 */
const _nextG=$("endNextGame");
if(_nextG){
 if(GAMES.length<2)_nextG.style.display="none";
 _nextG.onclick=()=>{$("mEnd").classList.remove("on");
  const i=GAMES.findIndex(g=>g.id===G.id);setGame(GAMES[(i+1)%GAMES.length].id);
  window.scrollTo({top:0,behavior:"smooth"});snap()};
}
[...document.querySelectorAll(".modal")].forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("on")}));
addEventListener("keydown",e=>{if(e.key==="Escape")[...document.querySelectorAll(".modal.on")].forEach(m=>m.classList.remove("on"))});

/* ===================== 進度保存 ===================== */
const snap=()=>{try{window.claude?.hot?.snapshot(()=>({g:G.id,c:CAT,q:S.queue,i:S.i,t:S.total,x:S.text}))}catch(e){}};
function start(d){
 const gid=d&&GAMES.some(x=>x.id===d.g)?d.g:GAMES[0].id;
 setGame(gid,true);
 if(d&&Array.isArray(d.q)&&d.q.length){
  CAT=typeof d.c==="string"&&cats().includes(d.c)?d.c:"全部"; drawCats();
  S={queue:d.q.filter(i=>i>=0&&i<G.topics.length),i:0,total:d.t|0,results:[],text:d.x||"",shown:null};
  S.i=Math.min(d.i|0,Math.max(0,S.queue.length-1));
  if(S.queue.length)render(); else newRound();
 } else newRound();
 snap();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(null);
