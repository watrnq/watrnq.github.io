/* ===================== 共用工具 ===================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hits=(t,arr)=>arr.filter(w=>t.includes(w));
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
