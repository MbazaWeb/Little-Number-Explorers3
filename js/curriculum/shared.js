// Shared helpers for the curriculum topics and the monolith game engine.
// ES module — exported as named bindings.

// ---- PRNG ----
export function rng(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

// ---- Random helpers ----
export function rand(r,min,max){if(max<min)throw new Error('Invalid range '+min+'\u2013'+max);return min+Math.floor(r()*(max-min+1))}
export function shuffle(r,a){a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
export function pick(r,a){return a[rand(r,0,a.length-1)]}

// ---- GCD ----
export function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){let t=b;b=a%b;a=t}return a||1}

// ---- Word list ----
const smallWords=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
export function word(n){if(n<0)return 'minus '+word(-n);if(n<20)return smallWords[n];if(n<100)return tens[Math.floor(n/10)]+(n%10?'-'+word(n%10):'');if(n<1000)return word(Math.floor(n/100))+' hundred'+(n%100?' '+word(n%100):'');if(n<1000000)return word(Math.floor(n/1000))+' thousand'+(n%1000?' '+word(n%1000):'');if(n<1000000000)return word(Math.floor(n/1000000))+' million'+(n%1000000?' '+word(n%1000000):'');if(n<1000000000000)return word(Math.floor(n/1000000000))+' billion'+(n%1000000000?' '+word(n%1000000000):'');return String(n)}

// ---- Option builders ----
export function optionNums(r,answer,max,count=3,min=0){max=Math.max(max,answer,min+count-1);min=Math.min(min,answer);const step=answer>999?100:answer>99?10:answer>30?5:1;let set=new Set();for(let d=1;d<=8;d++){for(let size of [d,d*step])for(let v of [answer-size,answer+size])if(v>=min&&v<=max&&v!==answer)set.add(v)}for(let v=min;set.size<count-1&&v<=max;v++)if(v!==answer)set.add(v);let pool=shuffle(r,[...set].slice(0,Math.max(count+2,6)));return shuffle(r,[answer,...pool.slice(0,count-1)])}
export function nameOptions(r,n,max,count){return optionNums(r,n,max,count).map(word)}

// ---- Difficulty ladder (age, level 1..20) ----
export function difficulty(age,level){
 let l=Math.max(1,Math.min(20,level)),t=(l-1)/19;
 let maxNum;
 if(age<=3)   maxNum=Math.round(3+2*t);
 else if(age===4) maxNum=Math.round(8+7*t);
 else if(age===5) maxNum=Math.round(10+10*t);
 else if(age===6) maxNum=Math.round(20+30*t);
 else if(age===7) maxNum=Math.round(100+900*t);
 else if(age===8) maxNum=Math.round(1000+99000*t);
 else if(age===9) maxNum=Math.round(10000+990000*t);
 else if(age===10)maxNum=Math.round(10000+990000*t);
 else if(age===11)maxNum=Math.round(100000+9900000*t);
 else             maxNum=Math.round(100000+999000000*t);
 let mulA,mulB;
 if(age<=5){mulA=2;mulB=Math.max(2,Math.round(2+2*t))}
 else if(age===6){mulA=2;mulB=Math.round(5+5*t)}
 else if(age===7){mulA=12;mulB=12}
 else if(age===8){mulA=Math.round(20+80*t);mulB=12}
 else if(age===9){mulA=Math.round(100+900*t);mulB=Math.round(2+8*t)}
 else if(age===10){mulA=Math.round(100+900*t);mulB=Math.round(2+10*t)}
 else if(age===11){mulA=Math.round(100+900*t);mulB=Math.round(2+10*t)}
 else {mulA=Math.round(100+900*t);mulB=Math.round(2+10*t)}
 let addTop=Math.min(maxNum,age<=5?20:Math.round(maxNum));
 let placeDigits=Math.max(1,Math.min(10,age<=3?1:age===4?2:age===5?2:age===6?2:age===7?Math.round(3+1*t):age===8?Math.round(3+2*t):age===9?Math.round(4+1*t):age===10?Math.round(5+1*t):age===11?Math.round(6+2*t):Math.round(7+3*t)));
 return {maxNum,addTop,mulA,mulB,placeDigits,level:l,t};
}
// Kept as a bridge for the monolith fallback
export function scale(start,max,l){return Math.max(start,Math.round(start+(max-start)*(l-1)/19))}
// 80% pass threshold, per age
export function passThreshold(profile){let n=profile&&profile.questions||5;return Math.max(1,Math.ceil(n*0.8))}

// ---- Decimal helpers ----
export function fmt2(h){return Math.floor(h/100)+'.'+String(h%100).padStart(2,'0')}
export function numChoices(r,ans,step,fmt){let cands=[ans+step,ans+2*step,ans+3*step,ans-step,ans-2*step,ans-3*step].filter(x=>x>0);let wrong=shuffle(r,cands).slice(0,3);return {answer:fmt(ans),options:shuffle(r,[ans,...wrong]).map(fmt)}}

// ---- Child name ----
export function cleanName(v){return typeof v==='string'?v.replace(/[<>]/g,'').trim().slice(0,20):''}

// ---- Reference data (shared across topics) ----
export const shapes=[{key:'circle',label:'Circle',symbol:'●',color:'#ef7276'},{key:'square',label:'Square',symbol:'■',color:'#5499ed'},{key:'triangle',label:'Triangle',symbol:'▲',color:'#f4b746'},{key:'star',label:'Star',symbol:'★',color:'#ae78eb'},{key:'diamond',label:'Diamond',symbol:'◆',color:'#38b8a4'},{key:'heart',label:'Heart',symbol:'♥',color:'#ef7da7'},{key:'rectangle',label:'Rectangle',symbol:'▬',color:'#4cb3aa'},{key:'oval',label:'Oval',symbol:'⬭',color:'#f39453'}];
export const colors=[{key:'red',label:'Red',color:'#ef7276'},{key:'blue',label:'Blue',color:'#5499ed'},{key:'yellow',label:'Yellow',color:'#f4b746'},{key:'green',label:'Green',color:'#5dbd77'},{key:'purple',label:'Purple',color:'#ae78eb'},{key:'orange',label:'Orange',color:'#f39453'}];
export const items=[['🍎','apple','apples'],['🍓','strawberry','strawberries'],['⭐','star','stars'],['🐥','chick','chicks'],['🍊','orange','oranges'],['🐝','bee','bees'],['🦋','butterfly','butterflies'],['🍉','watermelon','watermelons'],['🐟','fish','fish'],['🌷','flower','flowers']];