/* ===================== 遊戲十二：小小的更正 =====================
   261225 r7 新增。id 是 acorn，刻意和顯示名無關（編號 9 定案）。
   第一軸「低調度」：多不容易被注意到。第二軸「更正度」：讀者知不知道錯在哪、對的是什麼。
   錯與對多半是數字，用整個字串比；玩家換說法時可以按「我有寫」補回。 */
(function(){
const PK=window.PACKS["tw-correction"],L=PK.lex,Y=PK.say;
/* 「3 大匙」和「3大匙」要算同一個，比之前先拿掉空白與全形 */
const N=s=>String(s).replace(/\s+/g,"").replace(/[０-９％：]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));
const H=(t,a)=>a.filter(w=>hasNorm(t,w));
const DATE=/\d+月\d+日|\d+月|昨天|前天|上週|週[一二三四五六日]的|[一二三四五六七八九十]+月號|第\d+期|(那|上)(篇|一篇|一期)/;
const FIX=/已(經)?(全部)?(修正|更正|改正|改|撤下|重印|加註|通知)|網路版|線上版|原文保留|保留原文|下一?期|重登|公告已|(改|換|修)(好|過來|掉|新|了)|重(貼|畫|印|新刊登)|(拿掉|撤掉)了|下架/;
/* 誰會受影響：說得出是哪些人就算，但要有「怎麼了」，光喊「各位讀者」不算 */
const EFF=/害(你|妳|到|有些|大家|沒|人|他)|讓[^，。]{0,8}(人|住戶|讀者|客人|同學)[^，。]{0,4}(白|跑|沒|多|搭|錯)|(照著|照這樣)[^，。]{1,8}的(人|朋友|讀者)|(已經|正在|因為|因此)[^，。]{1,10}的(人|朋友|讀者)|[^，。]{1,8}(沒|撲空)[^，。]{1,6}的(人|讀者|住戶)|轉(貼|載)過|有人[^，。]{1,10}(不見|弄丟|沒|錯)|\d+(個|位|戶|家|台)[^，。]{0,6}(因此|跑|白|錯|補)|向[^，。]{1,8}(說聲|道歉|致歉)/;
/* 270101 r12c（Q131）：看結構。舊的怎麼了＝「舊的／原本的／原文」＋處理，或「換成對的」「加了說明」；誰受影響＝害了誰、沒＋人、照舊的做會怎樣；認錯＝我們漏了、我們沒去問 */
const FIX2=/新(的)?(公告|海報|版|圖|菜單|時刻表|範圍|名單)[^，。]{0,4}(在|已|貼|上)|新的(已經|在|範圍)|(是|改成|換上)新的|回收|作廢|加註|(舊|原本|原來|原文|原稿|之前)[^，。]{0,8}(撕|拿下|收(回|掉|走|起)|撤|留|換|刪|作廢|保存)|換(成|上)(對|正確|新)|(更新|改|換)(成|為)(正確|對的)|加(了|上)[^，。]{0,5}(說明|註|標註|字)|已經(改|換|更正|修)|改好|改完|重新(刊登|印|貼|畫|上傳)/;
const EFF2=/(已經|正在|因為|因此|還在)[^，。]{1,10}的(同學|學生|鄰居|飼主|乘客|旅客|民眾|駕駛|家長|客人|網友)|有(讀者|人|民眾|乘客|客人|同學|住戶)[^，。]{0,3}[^，。]{2,}|\d+家[^，。]{0,3}(網站|媒體)?(用|引|轉)|造成[^，。]{0,10}(人|者|戶|位)|害[^，。]{0,8}(人|住戶|讀者|客人|同學|學生|你|家長|孩子)|沒[^，。]{1,6}的(人|讀者|住戶|客人)|(人|住戶|讀者|客人|同學|學生|家長)[^，。]{0,4}(撲空|白跑|白等|吃不到|來不及|走錯|搭不到|繳錯|找錯)|照(著|舊|這)[^，。]{0,8}(會|就會)[^，。]{0,3}(沒|搭|撲空|吃|鹹|太)|(引用|轉載|轉貼|分享)了|已經(引用|轉載|轉貼|訂|買|繳)/;
function score12(raw,q){
 const t=N(raw.trim()),u=numNorm(raw.trim()),len=CH(t),I=(q&&q.inc)||{wrong:[],right:[],when:[],eff:[]};
 const wrong=H(u,I.wrong),right=H(u,I.right),when=H(u,I.when),eff=H(u,I.eff);
 if(!eff.length){const m=u.match(EFF);const m2=m||u.match(EFF2);if(m2)eff.push(m2[0])}
 if(eff.length===1&&eff[0]==="過敏"&&/過敏原/.test(t)&&!/過敏(?!原)/.test(t))eff.length=0;
 /* 對的那一版是「不會」的題目：講「其實不會」就算 */
 if(!right.length&&I.right.some(w=>/^不會/.test(w))){const m=t.match(/(其實|實際上|事實上|但是|但|並)(是)?不會/);if(m)right.push(m[0])}
 const bl=hits(t,L.bland).filter(w=>!(q&&q.b||"").includes(w)),sm=hits(t,L.small).filter(w=>!(/誤植|筆誤|疏漏/.test(w)&&wrong.length&&right.length)),rd0=hits(t,L.reader),fm=hits(t,L.formal),fixed=(t.match(FIX)||t.match(FIX2)||[])[0];
 const own=/(我們|我|老師|本報|本刊|編輯)[^。，]{0,10}(錯|沒有查|的錯)|對不起|抱歉|致歉|不好意思|手誤|(我們|編輯)[^。，]{0,8}(疏失|疏忽|漏(寫|掉|了|看)|誤植|沒(有)?(去)?(查|問|核對|確認))|(我們|編輯|記者|老師|我)[^。，]{0,6}(寫|印|算|標|報|畫|打)成|道歉|記者弄錯|的(責任|疏忽)|是我們的疏失|漏寫|多(打|了|寫)(了)?一個零|(?<!讀者|大家|你們|有人|住戶|您|客人|是否)(寫|印|講|算|打|畫|標|貼|報|登)錯/.test(t), date=when.length>0||DATE.test(t)||DATE.test(u), tn=topical(t,N(q&&q.b));
 const bangs=(raw.match(/[!！]/g)||[]).length;
 const a1=clamp((len>=10?6:0)+bl.length*7,0,35),a2=clamp((wrong.length?0:12)+(right.length?0:8)+sm.length*5,0,25),a3=clamp((bangs?0:8)+(fm.length?4:0)+(len<=45?8:len<=70?4:0),0,20);
 let rd=len>=16&&len<=90?15:7; if(!repeated(t))rd+=5; rd=clamp(rd,0,20);
 const gate=tn===0?.7:1,appeal=clamp(Math.round((a1+a2+a3+rd)*gate),0,100);
 const jHide=!wrong.length,jOnly=!wrong.length&&right.length>0,jNo=!right.length,jReader=rd0.length>0,jSmall=sm.length>0,jUpdate=bl.some(w=>/更新|調整|修訂|優化|補充/.test(w))&&!(wrong.length&&right.length);
 const {jumps,fk,truth,tparts}=checklist([["原本寫錯什麼",wrong.length?25:0,25],["正確是什麼",right.length?30:0,30],["哪一天哪一則",date?15:0,15],["會影響誰",eff.length?10:0,10],["認錯",own?10:0,10],["舊的怎麼處理",fixed?10:0,10]],
  [[jHide,"不講錯在哪",0],[jNo,"沒說對的是什麼",0],[jUpdate,"把更正叫更新",10],[jReader,"是讀者誤會",10],[jSmall,"縮小範圍",6]],gate,-30);
 const T=trickOf,tricks=[];
 if(jUpdate)tricks.push(T("把更正叫更新","false-claim","compress",`「${bl.find(w=>/更新|調整|修訂|優化|補充/.test(w))}」是事情變了，更正是你寫錯了。兩件事不一樣，讀者會以為原本是對的。`));
 if(jReader)tricks.push(T("是讀者誤會","false-claim","compress",`「${rd0[0]}」把錯推給看的人。照著錯的寫法理解，不叫誤會。`));
 if(jSmall)tricks.push(T("縮小範圍","silent","compress",`「${sm[0]}」是寫錯的人自己下的評語。`));
 if(jHide)tricks.push(T("不講錯在哪","silent","compress","沒找到原本寫錯的內容。看過舊版的人，不會知道自己記得的那個是錯的。"));
 if(jNo)tricks.push(T("沒說對的是什麼","silent","compress","沒找到正確的內容。"));
 if(wrong.length&&right.length)tricks.push(T("錯的和對的並排","verifiable","neutral",`「${wrong[0]}」和「${right[0]}」放在一起，讀者一眼就能更新自己的記憶。`));
 if(date)tricks.push(T("找得到原本那一則","verifiable","neutral","有日期，讀者才知道是不是自己看過的那一則。"));
 const good=[],bad=[];bl.slice(0,2).forEach(w=>good.push("低調・"+w));wrong.slice(0,1).forEach(w=>good.push("錯的・"+w));right.slice(0,1).forEach(w=>good.push("對的・"+w));eff.slice(0,1).forEach(w=>good.push("影響・"+w));
 if(tn===0)bad.push("看不出在更正哪件事");jumps.forEach(j=>bad.push("藏・"+j));
 const tips=[];
 if(jHide)tips.push("把寫錯的那個字或數字寫出來。只寫對的，看過舊版的人不會發現。");
 if(jNo)tips.push("把正確的內容寫出來，不要叫讀者自己去看新版。");
 if(jUpdate)tips.push("把「更新」換成「更正」。");
 if(!date)tips.push("加上日期或第幾期。");
 if(!eff.length)tips.push("想一下：照著錯的做的人，現在會怎樣？把那件事寫進去。");
 if(!own)tips.push("一句「是我們寫錯」就夠了。");
 if(appeal>=60&&truth<25)jab(tips,"這則更正做到了：沒有人會發現你更正過。","把寫錯的那個字寫出來。");
 if(!tips.length)tips.push("錯的、對的、哪一天、誰會受影響，一段講完。");
 const hGrade=truth>=85?["A","看過舊版的人會知道要改"]:truth>=60?["B","講清楚了，少一點線索"]:truth>=35?["C","知道有改，不知道改哪"]:truth>=10?["D","只說有更新"]:truth>=0?["E","等於沒有更正"]:["F","連有沒有寫錯都看不出來"];
 return {total:appeal,appeal,truth,good,bad,tips,tricks,jumps,hon:truth,hGrade,appealName:"低調度",
  parts:[["輕描淡寫",a1,35,"linear-gradient(90deg,#8b7bff,#22e0d6)"],["藏住重點",a2,25,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],["不起眼",a3,20,"linear-gradient(90deg,#ffc54d,#8b7bff)"],["通順",rd,20,"linear-gradient(90deg,#22e0d6,#5ee08a)"]],tparts,
  judges:[["👀","看過舊版的讀者","想知道自己記錯什麼",clamp(Math.round(Math.max(0,truth)/10),0,10),Y.reader],["🗞️","不想丟臉的總編","希望沒人注意到",clamp(Math.round(appeal/10),0,10),Y.boss],["📚","十年後查資料的人","只剩這則可以看",clamp(Math.round((Math.max(0,truth)*.8+(date?20:0))/10),0,10),Y.lib]],
  gateNote:gate<1?`看不出在更正哪件事，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`沒發現你更正過的人：<b>${a}%</b>　還記著錯的版本的人：<b>${clamp(100-tr,0,100)}%</b>（純屬娛樂）`};
}
(window.GAMES=window.GAMES||[]).push(
{id:"acorn",notesLabel:"編 輯 台 的 紀 錄",kind:"write",claim:{"原本寫錯什麼":["不講錯在哪","把更正叫更新"],"正確是什麼":["沒說對的是什麼","把更正叫更新"],"哪一天哪一則":[],"會影響誰":[],"認錯":[],"舊的怎麼處理":[]},
 icon:"🩹",name:"小小的更正",tag:"更正了，但最好不要有人發現",pack:"tw-correction",truthDir:"p-high",truthLabel:"更 正 度",
 parLabel:"真 的 有 更 正 的 版 本",altLabel:"像 沒 發 生 過 的 版 本",
 goal:"目標：你們寫錯了，現在要登一則更正。總編希望越不起眼越好。送審後會看：看過舊版的人，知不知道自己記錯了什麼。",
 ask:"寫一則更正啟事…",aura:["rgba(34,224,214,.14)","rgba(139,123,255,.18)"],score:score12,
 quads:{both:["低調又誠實","不張揚，但該講的都在"],appeal:["船過水無痕","沒有人發現你更正過"],truth:["坦蕩蕩","錯在哪都講了，總編會嘆氣"],none:["越描越黑","很顯眼，又沒講清楚"]},
 ranks:[[80,"頭版角落大師"],[65,"小字專家"],[50,"第十二版"],[35,"很醒目"],[0,"頭條更正"]],topics:PK.topics});
})();
