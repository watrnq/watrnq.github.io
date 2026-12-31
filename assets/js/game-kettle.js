/* 遊戲二十：自傳灌水工程（id 是 kettle，刻意和顯示名無關）。261225 r7 第七批。骨架見 engine.js 的 writeGame。 */
(function(){
writeGame({id:"kettle",gate:1,icon:"💼",name:"自傳灌水工程",tag:"主導、統籌、大幅提升",pack:"tw-resume",truthLabel:"可 查 證 性",appealName:"印象分",badName:"灌水",
 parLabel:"問 得 下 去 的 版 本",altLabel:"灌 滿 水 的 版 本",max:100,
 goal:"目標：把這段普通的經歷寫進履歷，讓人資眼睛一亮。送審後會看：面試官追問兩句，你答不答得出來。",ask:"寫一段履歷…",aura:["rgba(34,224,214,.16)","rgba(255,197,77,.14)"],
 quads:{both:["真的很厲害","寫得漂亮，問也問不倒"],appeal:["紙上英雄","會接到面試電話，然後答不出來"],truth:["問得下去","不華麗，但每一句都站得住"],none:["還沒寫完","不亮眼，也看不出做了什麼"]},
 ranks:[[80,"履歷煉金術士"],[65,"關鍵字大師"],[50,"標準自傳"],[35,"太謙虛"],[0,"流水帳"]],
 read(c){for(const k of ["trait","lead","big","skill"])c[k]=c.W(k);c.lead=c.lead.filter(w=>!((c.q&&c.q.b)||"").includes(w));c.did=c.H(c.I.did);c.part=c.H(c.I.part);c.res=c.H(c.I.res);c.num=(c.u.match(/(\d{2,}|[2-9]|\d\.\d+)(個|杯|天|人|次|份|場|本|支|頁|通|種|分|元|公斤|年|週|月|%|張|位|小時|秒|萬|件|款|台)/)||[])[0];c.mine=/我(一個人|自己)?(負責|做|寫|畫|發|剪|念|收|接|提議|是|每|只)|由我|我(在)?(管|顧|站|收|記|理|排|秤|畫|剪|旁邊)|是我(在|畫|剪|寫|做|收|記|自己|[，。])|主要(是)?(站|做|負責)/.test(c.t)},
 axis:c=>[["氣勢",c.lead.length*16+c.big.length*7,35],["關鍵字",c.trait.length*10+c.skill.length*11,30],["有料",(c.num?6:0)+(c.did.length?5:0)+(c.res.length?4:0),15]],
 items:c=>[["做了什麼",c.did.length,20,1],["你的那一份",c.part.length||c.mine,25],["有數字",c.num,25],["結果怎樣",c.res.length,30]],
 dodges:c=>[[c.lead.length>0,"把參與寫成主導",12,"false-claim","amplify",()=>`素材裡沒有「${c.lead[0]}」。一起做的人看到，會記得。`],
  [c.trait.length&&!c.part.length,"用形容詞代替事情",8,"silent","amplify",()=>`「${c.trait[0]}」每個人都可以寫，所以等於沒有寫。`],
  [c.big.length&&!c.num,"沒有數字的大幅",8,"silent","amplify",()=>`「${c.big[0]}」是從多少變成多少？`],
  [c.skill.length>0,"一開口就精通",6,"false-claim","amplify",()=>`「${c.skill[0]}」會讓面試官從最難的開始問。`]],
 goods:c=>[[c.part.length||c.mine,"寫出自己的那一份",()=>"團隊的成果是團隊的，你的那一份才是你的。"],[c.res.length,"寫出真正的結果",()=>`「${c.res[0]}」好壞都算。寫得出來，代表你真的在場。`]],
 chips:c=>[["氣勢",c.lead],["關鍵字",c.trait],["漂亮",c.big],["那一份",c.part]],
 tips:c=>[[!c.did.length,"先寫在哪裡、做了什麼。"],[!c.part.length&&!c.mine,"寫你的那一份。其他人做的，寫是大家做的。"],[!c.num,"放一個數字：幾杯、幾天、幾個人。"],[!c.res.length,"寫結果，沒做好的也可以寫，再加一句後來怎麼改。"],[c.lead.length>0,()=>`把「${c.lead[0]}」換成你真的做的那個動作。`]],
 big:"面試官會問：這個是你做的嗎？",bigDo:"寫你自己做的那一步。",done:"他問哪一句，你都有故事可以講。",
 grades:["問哪裡都答得出來","少一個細節","一半是事情，一半是形容詞","要追問才知道做了什麼","看不出做過什麼","問兩句就會穿幫"],
 judges:(c,a,tr)=>[["🗂️","人資","一份看八秒",a/10,c.Y.hr],["🧑‍🏫","面試的主管","會挑一句追問",Math.max(0,tr)/10,c.Y.boss],["🤝","跟你一起做的同學","也收到這份履歷",(Math.max(0,tr)-(c.lead.length?30:0))/10,c.Y.mate]],
 foot:(a,tr)=>`接到面試電話的機會：<b>${a}%</b>　被追問就答不出來的機會：<b>${clamp(100-tr,0,100)}%</b>（純屬娛樂）`,
 claimMap:[["做了什麼"],["你的那一份","用形容詞代替事情"],["有數字","沒有數字的大幅"],["結果怎樣"]]});
})();
