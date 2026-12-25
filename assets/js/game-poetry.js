/* ===================== 遊戲五：詩詞作家選擇題 =====================
   261225 r7 新增。第一款 kind:"choice"，介面與統計在 kind-choice.js，
   這支只有計分規則與文案。

   考的不是背了多少詩，是「你有多確定，而那個確定可不可靠」。
   所以 score() 回的不是吸引力／真實性，是答對與否、把握度、以及四格裡的哪一格。
   沒有 truthDir：選擇題沒有 p/k 兩組，校準看的是答對率與誘答項。 */
(function(){
const PK=window.PACKS["tw-poetry"];

/* 確定且對 100／確定但錯 0／不確定 50。理由見 kind-choice.js 檔首。 */
function score5(q,at,sure){
 const right=at===q.ans;
 return {right,cal:sure?(right?100:0):50,
  quad:sure?(right?"knew":"fooled"):(right?"lucky":"humble")};
}

(window.GAMES=window.GAMES||[]).push(
{id:"poetry",kind:"choice",icon:"📜",name:"詩詞作家選擇題",tag:"這句話被動過哪裡？字，還是署名",
 pack:"tw-poetry",
 goal:"目標：找出沒被動過的那一個。選完還要說你有多確定。答錯不丟臉，很確定卻答錯才值得記住。",
 aura:["rgba(34,224,214,.18)","rgba(255,197,77,.14)"],
 score:score5,
 quads:{knew:["你真的知道","選對了，而且你知道自己是對的。"],
        fooled:["你記得的版本被換過了","你很確定，但答案不是這個。假訊息最安全的藏身處，就是你從來沒有懷疑過的地方。"],
        lucky:["選對了，但你沒把握","直覺是對的。下次可以多相信自己一點，或者去查一下。"],
        humble:["沒選對，但你有保留","你知道自己不確定，這已經擋掉一半的誤傳了。"]},
 ranks:[[100,"校勘學者"],[80,"抓得到假"],[60,"半信半疑"],[40,"被順口騙過"],[0,"記憶被改寫"]],
 topics:PK.topics
});
})();
