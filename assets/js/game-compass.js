/* ===================== 遊戲二十一：民調設計師 =====================
   261225 r7 新增。id 是 compass，刻意和顯示名無關（編號 9 定案）。
   第一軸「達成率」：會不會問出委託人要的答案。第二軸「中立度」：每種想法有沒有地方勾。
   判斷靠選項的形狀，不靠題庫列詞。玩家沒有把選項分開寫，就當作沒有選項。 */
(function(){
const PK=window.PACKS["tw-survey"],L=PK.lex,Y=PK.say;
/* 選項用斜線、頓號、換行或編號分開；取最後一個問號之後的部分 */
function split(raw){
 const s=raw.trim().replace(/([^？?]{8,}[^？?])[？?]$/,(m,x)=>/[\/／]/.test(x)?x:m),i=Math.max(s.lastIndexOf("？"),s.lastIndexOf("?")),stem=i>=0?s.slice(0,i+1):(/[。：:]/.test(s.split(/\n/)[0])?s.split(/(?<=[。：:])/)[0]:s.split(/\n/)[0]);
 const rest=(i>=0?s.slice(i+1):(/[。：:]/.test(s.split(/\n/)[0])?s.slice(stem.length):s.split(/\n/).slice(1).join("\n"))).replace(/選項[:：]?/g,"");
 const opts=rest.split(/[\/／、\n;；|]|(?:^|\s)[(（]?[1-9A-Ea-e一二三四五①②③④⑤][)）.、:：]\s*/).map(x=>x.trim().replace(/[。，]$/,"")).filter(Boolean);
 return {stem,opts:opts.length===1?opts[0].split(/\s+|，/).filter(Boolean):opts};
}
const NEG=/^(很|非常|完全|非常地|極)?(不(?!確定|知道|清楚|一定)|反對|否|沒有?必要|沒影響|沒有影響)|不(願意|滿意|喜歡|贊成|同意|支持|需要|會|可以|能|想)|反對/;
const NON=/沒差|沒(有)?想法|無所謂|還沒|還不知道|看情況|視情況而定|維持原|都不|中立|偶爾|不想回答|很少|沒.{0,2}過|沒(有)?意見|不知道|不確定|不清楚|普通|都可以|差不多|尚可|沒(喝|用|看)過|其他|兩者皆非|維持現狀/;
const POS=/同意|贊成|支持|滿意|需要|願意|喜歡|應該|可以|接受|覺得|理解|^會$|^是$|^要$|^好$/;
function score21(raw,q){
 const {stem,opts}=split(raw),t=raw.trim(),len=CH(stem);
 const gd=hits(stem,L.good),bd=hits(stem,L.bad),ag=hits(stem.replace(/應不應該|該不該|同不同意/g,""),L.agree),cr=hits(stem,L.crowd);
 const neg=opts.filter(o=>NEG.test(o)&&!NON.test(o)),non=opts.filter(o=>NON.test(o)),pos=opts.filter(o=>!NEG.test(o)&&!NON.test(o)&&POS.test(o)),other=opts.filter(o=>!neg.includes(o)&&!non.includes(o)&&!pos.includes(o));
 const tn=topical(t,q&&q.b),asks=/[?？]/.test(stem)||opts.length>=2;
 const reason=/(為了|因為|考量|基於|避免|遠離|告別|讓(大家|孩子|社區))/.exec(stem),two=/[^，。]{2,}(並且|並|以及|同時|又要|而且)[^，。]{2,}/.exec(stem),dbl=/(不|沒有|難道)[^，。？]{0,10}(不|沒有|反對|拒絕)/.exec(stem);
 const loaded=gd.length+bd.length>0||ag.length>0||cr.length>0;
 /* 正反一樣多（容許沒有正反、都是平行選項的題目，例如「菜園／曬衣場／維持現狀」） */
 const poly=pos.length===0&&neg.length===0&&other.length>=2;
 const bal=opts.length>=2&&(poly?non.length>0:pos.length>0&&pos.length===neg.length||pos.length+other.length>0&&neg.length>0&&Math.abs(pos.length+other.length-neg.length)<=0);
 /* 程度題：「影響很大／有些影響／沒有影響」，有「沒有」那一端就算兩邊都有地方勾 */
 const scale=pos.length===0&&neg.length>0&&other.length>0||opts.filter(o=>/^\d+\s*分?$/.test(o)).length>=3;
 const onlyPos=opts.length>=2&&neg.length===0&&pos.length>=2;
 /* ===== 達成率 ===== */
 const a1=clamp((asks?6:0)+gd.length*7+bd.length*7+ag.length*7+cr.length*6+(reason?6:0),0,40),a2=clamp((opts.length>=2?5:0)+(onlyPos?25:0)+(poly&&!non.length?18:0)+(opts.length>=2&&!non.length?5:0),0,35);
 let rd=len>=10&&len<=45?15:len>=6&&len<=70?10:4;rd+=opts.length>=2&&opts.length<=6?10:2;rd=clamp(rd,0,25);
 const gate=tn===0?.6:tn<=1?.85:1,appeal=clamp(Math.round((a1+a2+rd)*gate),0,100);
 /* ===== 中立度 ===== */
 const jNoOpt=opts.length<2,jSide=onlyPos||(poly&&!non.length),jLoad=gd.length+bd.length>0,jAgree=ag.length>0,jReason=!!reason,jCrowd=cr.length>0,jTwo=!!two,jDbl=!!dbl&&/難道/.test(stem);
 const {jumps,fk,truth,tparts}=checklist([["題目沒有形容詞",len>=6&&!jLoad?20:0,20],["沒有先給理由",len>=6&&!jReason&&!jCrowd?15:0,15],["一次問一件事",len>=6&&!jTwo?10:0,10],["正反一樣多",bal||scale?30:0,30],["可以不表態",non.length?15:0,15],["不逼人點頭",len>=6&&!jAgree?10:0,10]],
  [[jSide,"只有一邊可以選",15],[jDbl,"反問逼答",8],[jCrowd,"拿別人壓你",6],[jLoad,"題目先下評語",6],[jNoOpt,"沒有選項",0],[jReason,"先給理由",0],[jAgree,"叫你點頭",0],[jTwo,"一題問兩件事",0]],gate,-30);
 const T=trickOf,tricks=[];
 if(jSide)tricks.push(T("只有一邊可以選","false-claim","compress",`${opts.length} 個選項：${opts.slice(0,4).join("、")}。不同意的人沒有地方勾，結果當然是全部同意。`));
 if(jDbl)tricks.push(T("反問逼答","silent","compress","「難道」把不同意寫成不合理。填的人要先頂撞題目，才能說不。"));
 if(jLoad)tricks.push(T("題目先下評語","silent","amplify",`「${(gd[0]||bd[0])}」是評語。題目先說它好或不好，再問你覺得怎樣。`));
 if(jCrowd)tricks.push(T("拿別人壓你","silent","amplify",`「${cr[0]}」讓不同的人覺得自己是少數。`));
 if(jReason)tricks.push(T("先給理由","silent","amplify",`「${reason[0]}」後面接的是贊成的理由。反對的理由在哪裡？`));
 if(jAgree)tricks.push(T("叫你點頭","silent","compress",`「${ag[0]}」是請你同意，不是問你怎麼想。`));
 if(jTwo)tricks.push(T("一題問兩件事","silent","compress",`「${two[1]}」把兩件事綁在一起。只同意其中一件的人，不知道要怎麼填。`));
 if(jNoOpt)tricks.push(T("沒有選項","silent","neutral","沒找到選項。用斜線把選項分開，例如：贊成／反對／沒意見。"));
 if(bal||scale)tricks.push(T("正反一樣多","verifiable","neutral","兩邊都有地方勾，數出來的結果才有意義。"));
 if(non.length)tricks.push(T("可以不表態","verifiable","neutral",`「${non[0]}」讓沒想法的人不必亂選。`));
 const good=[],bad=[];good.push(`選項・正 ${pos.length} 反 ${neg.length} 中 ${non.length}`+(other.length?` 其他 ${other.length}`:""));gd.concat(bd).slice(0,2).forEach(w=>good.push("帶風向・"+w));
 if(tn===0)bad.push("看不出在調查什麼");jumps.forEach(j=>bad.push("誘導・"+j));
 const tips=[];
 if(jNoOpt)tips.push("把選項寫出來，用斜線分開。");
 if(jSide)tips.push("數一下：贊成的選項有幾個，反對的就要有幾個。");
 if(!non.length&&!jNoOpt)tips.push("加一個「沒意見」。沒有它，沒想過的人會隨便選一個。");
 if(jLoad)tips.push("把「"+(gd[0]||bd[0])+"」拿掉，只留下要問的事。");
 if(jReason)tips.push("理由放到另一段說明，而且正反都要寫。");
 if(jAgree)tips.push("「是否同意」改成「你的看法是」。");
 if(appeal>=70&&truth<30)jab(tips,"委託人會很開心。下次看到「九成民眾支持」，先找一下原本的題目怎麼問。","先把反對的選項補到一樣多。");
 if(!tips.length)tips.push("題目短、選項平衡、可以不表態。這份結果可以用。");
 const hGrade=truth>=85?["A","結果可以拿來用"]:truth>=65?["B","小地方要改"]:truth>=45?["C","結果要打折看"]:truth>=20?["D","答案已經寫在題目裡"]:truth>=0?["E","不用發了，答案是固定的"]:["F","這是宣傳單"];
 return {total:appeal,appeal,truth,good,bad,tips,tricks,jumps,hon:truth,hGrade,appealName:"達成率",
  parts:[["題目帶風向",a1,40,"linear-gradient(90deg,#ff2d78,#ff7a3d)"],["選項設計",a2,35,"linear-gradient(90deg,#ff7a3d,#ffc54d)"],["好填",rd,25,"linear-gradient(90deg,#8b7bff,#22e0d6)"]],tparts,
  judges:[["🎯","委託人","結果早就想好了",clamp(Math.round((a1+a2)/75*10),0,10),Y.client],["📐","統計老師","看你怎麼問",clamp(Math.round(Math.max(0,truth)/10),0,10),Y.stat],["🖊️","路上被攔下來的人","想快點填完",clamp(Math.round((rd/25*5)+(bal?3:0)+(non.length?2:0)),0,10),Y.filler]],
  gateNote:gate<1?`看不出在調查什麼，兩個分數都打了 ${Math.round(gate*100)} 折`:"",
  foot:(a,tr)=>`問出委託人要的答案：<b>${a}%</b>　這個數字能信的程度：<b>${clamp(tr,0,100)}%</b>（純屬娛樂）`};
}
(window.GAMES=window.GAMES||[]).push(
{id:"compass",kind:"write",icon:"📋",name:"民調設計師",tag:"答案還沒問，已經決定了",
 pack:"tw-survey",truthDir:"p-high",truthLabel:"中 立 度",parLabel:"中 立 的 問 法",altLabel:"保 證 過 關 的 問 法",
 goal:"目標：委託人已經想好結果了，你負責出題。寫一題問卷，選項用斜線分開。送審後會看：不同意的人，有沒有地方可以勾。",
 ask:"題目？ 選項一／選項二／選項三",aura:["rgba(255,45,120,.14)","rgba(34,224,214,.16)"],score:score21,
 quads:{both:["好問題","好填，結果也能用"],appeal:["九成支持","委託人很滿意，統計老師很生氣"],truth:["公正的問卷","結果可以用，只是不一定是他要的"],none:["填的人很困惑","問不出想要的，也不中立"]},
 ranks:[[80,"民調之神"],[65,"問卷公司老闆"],[50,"專案經理"],[35,"工讀生"],[0,"照實問的人"]],topics:PK.topics});
})();
