/* ===================== 遊戲一：狗血記者就是我 =====================
   261223 r4b：詞庫與題庫已搬到 js/pack-tw-headline.js，這份只留計分與註冊。 */
const PK=window.PACKS["tw-headline"];
const L1=PK.lex, UNIT1=PK.UNIT1, NUMS=PK.NUMS, OPEN_S=PK.OPEN_S, OPEN_W=PK.OPEN_W, SAY1=PK.say;

function score1(raw,q){
 const t=raw.trim(), len=CH(t);
 const cS=hits(t,L1.cS),cM=hits(t,L1.cM),em=hits(t,L1.em),au=hits(t,L1.au),ur=hits(t,L1.ur),
       so=hits(t,L1.so),tw=hits(t,L1.tw),hy=hits(t,L1.hy),nn=hits(t,L1.nn),pl=hits(t,L1.pl);
 const digit=/\d/.test(t)||/[一二三四五六七八九十百千萬兩]\s*(年|月|日|天|分鐘|小時|元|倍|次|人|杯|道|行|歲)/.test(t);
 const unit=UNIT1.test(t), quote=/[「」『』""']/.test(t);
 const bangs=(t.match(/[!！]/g)||[]).length, qs=/[?？]/.test(t);
 const clauses=(t.match(/[，,、：:；;—－…]/g)||[]).length;

 const vg=hits(t,L1.vg), gos=hits(t,L1.gos);
 const nums=NUMS(t), openS=OPEN_S.test(t), openW=OPEN_W.test(t), open=openS||openW;
 const tn=topical(t,q&&q.b);

 /* ===== 吸引力 /100 —— 浮誇手法在這裡「確實」有效，這是現實 ===== */

 /* 好奇缺口 /30 */
 let cu=len>=8?9:2;
 cu+=Math.min(cS.length*9,15)+Math.min(cM.length*5,10)+Math.min(vg.length*8,15);
 if(openS)cu+=10; else if(openW)cu+=8;
 if(qs||/為什麼|為何|如何/.test(t))cu+=3;
 cu=clamp(cu,0,30);

 /* 情緒張力 /25 */
 let eo=len>=8?7:2;
 eo+=Math.min(em.length*7,15)+Math.min(hy.length*6,12)+Math.min(ur.length*4,7)+Math.min(au.length*4,7);
 if(bangs>=1&&bangs<=2)eo+=3;
 if(tw.length)eo+=4; if(nums>=2)eo+=4;
 eo=clamp(eo,0,25);

 /* 題材辨識度 /20 —— 讀者看不出在講什麼就不會點 */
 const tp=tn>=3?20:tn===2?16:tn===1?11:((nn.length||pl.length)?5:0);

 /* 八卦勾子 /10 */
 const gz=clamp(gos.length*5,0,10);

 /* 可讀性 /15 */
 let cr=len>=12&&len<=32?7:(len>=8&&len<=42?4:1);
 cr+=clauses>=1&&clauses<=3?4:(clauses>3?1:0);
 if(!repeated(t))cr+=2; if(bangs<3)cr+=2;
 cr=clamp(cr,0,15);

 /* 題材閘門：沒有題材，前面的技巧再漂亮也沒人點 */
 const gate=tp===0?.6:tp<=11?.85:1;
 const appeal=clamp(Math.round((cu+eo+tp+gz+cr)*gate),0,100);

 /* ===== 真實性 /100 —— 獨立計算，跟吸引力互不相干 ===== */
 const thin=(nn.length+pl.length)===0&&!quote&&!so.length;

 /* 可查證具體 /40 */
 let vf=0;
 if(digit)vf+=so.length?14:5;
 if(quote)vf+=6; if(so.length)vf+=8;
 if(unit&&(nn.length||so.length))vf+=4;
 vf+=Math.min(nn.length*3,8)+Math.min(pl.length*2,4);
 vf=clamp(vf,0,40);

 /* 不誇大 /30 */
 let ex=30;
 ex-=Math.min(hy.length*12,30); ex-=Math.min(em.length*7,21);
 if(bangs>=3)ex-=6;
 ex=clamp(ex,0,30);

 /* 不模糊 /30 */
 let cl=30;
 cl-=Math.min(vg.length*12,24);
 if(tn===0)cl-=12; if(thin)cl-=8;
 if((cS.concat(cM,em,hy).join("").length)/Math.max(len,1)>.42)cl-=8;
 cl=clamp(cl,0,30);

 const truth=clamp(vf+ex+cl,0,100);

 /* ---- 手法拆解 ---- */
 const tricks=[], bad=[];
 if(vg.length)tricks.push({n:"模糊指代",e:"「"+vg[0]+"」刻意不講是什麼。這是農場標題的招牌：把主角藏起來，你只能點進去才知道 —— 通常進去後會發現不值得。",lv:"hard"});
 if(cS.length||cM.length)tricks.push({n:"資訊缺口",e:"「"+(cS[0]||cM[0])+"」先讓你發現自己不知道，再讓你非補不可。內文若沒給答案，就是空頭支票。",lv:thin?"hard":"soft"});
 if(em.length)tricks.push({n:"情緒放大",e:"「"+em[0]+"」用強度取代資訊，讓你在判斷事實之前先有反應。",lv:"hard"});
 if(hy.length)tricks.push({n:"絕對化保證",e:"「"+hy[0]+"」消滅了例外，你就不會去想反例。這類詞幾乎不可能為真。",lv:"hard"});
 if(ur.length)tricks.push({n:"急迫與稀缺",e:"「"+ur[0]+"」壓縮你的思考時間，讓你先動作再想。",lv:"hard"});
 if(au.length)tricks.push({n:"對號入座",e:"「"+au[0]+"」把一件泛泛的事講成跟你有關，你就會覺得非讀不可。",lv:"soft"});
 /* 261223 r3 更正：原本寫「蔡格尼效應」，但 Ghibellini & Meier (2025) 的 59 篇
    後設分析把它打到 dz=0.15。該引的是 Ovsiankina 效應（被中斷的任務約 67% 會被接回去），
    而且機制更貼切 —— 那講的就是「回去把它做完」，正是點進去這個動作。 */
 if(open)tricks.push({n:"未完成句",e:"句子停在沒講完的地方。被打斷的事情會讓人想回頭把它做完，這個傾向叫 Ovsiankina 效應。",lv:"soft"});
 if(digit&&so.length)tricks.push({n:"數字＋出處",e:"有數字也有來源（"+so[0]+"），讀者可以去查證。這是正當的。",lv:"good"});
 else if(digit)tricks.push({n:"無出處數字",e:"沒有說明數字哪裡來。大腦會把看起來精確的數字當成事實。",lv:"soft"});
 if(nn.length||pl.length||quote)tricks.push({n:"可驗證細節",e:"具體的人、地點或引述讓讀者能自己判斷真假。這是正當的。",lv:"good"});

 const hon=truth;
 const hGrade=hon>=85?["A","資訊誠實，讀者點進來不會覺得被騙"]:hon>=70?["B","有技巧，但沒有越線"]:hon>=50?["C","開始在操弄讀者了"]:hon>=30?["D","標題黨，內文大概撐不住"]:["E","純騙點擊，這種標題是污染"];

 if(len>42)bad.push("太長，讀者眼睛會跳過");
 if(repeated(t))bad.push("有重複的字詞");
 if(len<8)bad.push("短到沒有資訊");
 if(tp===0)bad.push("看不出在講什麼題材，沒有人會點");
 else if(tp<=11)bad.push("跟素材的關聯太弱，讀者抓不到重點");

 const good=[];
 cS.slice(0,2).forEach(w=>good.push("懸念・"+w)); cM.slice(0,2).forEach(w=>good.push("疑問・"+w));
 em.slice(0,2).forEach(w=>good.push("情緒・"+w)); ur.slice(0,1).forEach(w=>good.push("急迫・"+w));
 if(digit)good.push("具體・數字"); if(unit)good.push("具體・單位"); if(quote)good.push("具體・引述");
 if(au.length)good.push("對號入座・"+au[0]); if(so.length)good.push("可信・"+so[0]);
 if(tw.length)good.push("轉折・"+tw[0]);
 if(open)good.push("留白・話沒講完"); if(nums>=2)good.push("數字對比・"+nums+" 組");
 hy.slice(0,2).forEach(w=>good.push("絕對化・"+w));
 gos.slice(0,2).forEach(w=>good.push("八卦・"+w));
 if(tp>=16)good.push("題材清楚・"+tn+" 個共同詞");

 const tips=[];
 if(tp===0)tips.push("最大的問題是看不出在講什麼。真實的農場標題一定會講出題材 ——「震驚！茶水間驚見這一幕」有人點，「震驚！這一幕太扯」沒有人點。題材是門票，手法才是加分。");
 if(em.length>=2&&thin)tips.push("情緒拉滿、一個事實都沒有。吸引力會高、真實性會掉到谷底 —— 這正是真實新聞標題每天在做的交易。");
 if(gz===0&&appeal<70)tips.push("可以加一點八卦感：「畫面」「反應」「一句話」「尷尬」這種詞會讓讀者覺得有好戲看，而且不必說謊。");
 if(vf<15)tips.push("真實性要靠可查證的東西：數字要有出處、人物要具體、最好有一句引述。這是唯一能同時拉高兩個分數的加法。");
 if(cu<18)tips.push("製造資訊缺口：把結果藏起來一半。結尾停在「原因有三個」「那句話主管看了很久」這種還沒講完的地方。");
 if(cr<11)tips.push(len>32?"砍掉三成。中文標題 12–30 字最好讀，超過就會被眼睛跳過。":"加一個轉折或一個冒號，讓句子有兩段呼吸：前半給畫面，後半給懸念。");
 if(appeal>=65&&truth<40)tips.push("你拿到高吸引力的方式，就是真實媒體每天換取點擊的方式。下次看到同樣的句型，你會知道對方在做什麼。");
 if(!tips.length)tips.push("兩個分數同時站得住，這是最難的一格。試試更難的素材。");

 return {total:appeal,appeal,truth,good,bad,tips,tricks,hon,hGrade,
  parts:[["好奇缺口",cu,30,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],["情緒張力",eo,25,"linear-gradient(90deg,#ff7a3d,#ffc54d)"],
         ["題材辨識度",tp,20,tp?"linear-gradient(90deg,#22e0d6,#5ee08a)":"linear-gradient(90deg,#ff6b5e,#ff2d78)"],
         ["八卦勾子",gz,10,"linear-gradient(90deg,#ff2d78,#8b7bff)"],
         ["可讀性",cr,15,"linear-gradient(90deg,#8b7bff,#22e0d6)"]],
  tparts:[["可查證具體",vf,40,"linear-gradient(90deg,#5ee08a,#22e0d6)"],["不誇大",ex,30,"linear-gradient(90deg,#22e0d6,#8b7bff)"],
          ["不模糊",cl,30,"linear-gradient(90deg,#8b7bff,#5ee08a)"]],
  judges:[["🤖","演算法大神","只看點擊率與留存",clamp(Math.round(appeal/100*10),0,10),SAY1.algo],
          ["🥜","鄉民","代表 PTT 和 Dcard 鄉民",clamp(Math.round(eo/25*4+gz/10*3+tp/20*3),0,10),SAY1.peanut],
          ["🧐","總編","做了二十年總編輯",clamp(Math.round(truth/100*7+cr/15*3),0,10),SAY1.editor]],
  gateNote:gate<1?`題材辨識度不足，吸引力打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`模擬觸及：<b>${(Math.round(Math.pow(a,2.7)/100)*100).toLocaleString()}</b> 次　點進來罵人的比例：<b>${Math.max(0,100-tr)}%</b>（純屬娛樂）`};
}

(window.GAMES=window.GAMES||[]).push(
{id:"clickbait",icon:"🔥",name:"狗血記者就是我",tag:"把平凡素材寫成最吸睛的標題",
 parLabel:"參 考 範 例（誠實版）",altLabel:"農 場 標 題 版（示範操弄手法）",
 goal:"目標：寫出點閱率最高的版本 —— 包括用上那些你每天在新聞標題看到的浮誇詞。總分只算流量，不扣誠信分；送審後會攤開告訴你，剛才用了哪幾招在操弄讀者。",
 ask:"在這裡寫出你最勁爆的版本…",aura:["rgba(255,45,120,.22)","rgba(34,224,214,.14)"],
 score:score1,
 quads:{both:["真本事","又好看又誠實，這是最難的一格"],appeal:["農場之王","點閱會很漂亮，讀者點進來會罵人"],truth:["乖寶寶","誠實，但沒有人會注意到"],none:["白寫了","既不吸引人，也不可靠"]},
 ranks:[[80,"流量之神",""],[65,"農場標題大師",""],[50,"熱搜候補",""],[35,"流量萌新",""],[0,"已讀不回",""]], topics:PK.topics
});
