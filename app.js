(() => {
'use strict';
const $ = id => document.getElementById(id);
const input=$('nameInput'), hint=$('hint'), intro=$('intro'), result=$('result');
const music=$('music');
const STUDENTS=window.STUDENTS||[];
let current=null, audioCtx=null, musicStarted=false;
const norm=s=>(s||'').toString().normalize('NFKC').toLowerCase()
 .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآٱ]/g,'ا')
 .replace(/[ؤئ]/g,'و').replace(/ة/g,'ه').replace(/ۀ/g,'ه')
 .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
 .replace(/[\u200c\u200b\s]+/g,'').replace(/[^\p{L}\p{N}]/gu,'');
function lev(a,b){
 const prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  let cur=[i];
  for(let j=1;j<=b.length;j++)cur[j]=Math.min(cur[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
  for(let j=0;j<=b.length;j++)prev[j]=cur[j];
 }
 return prev[b.length];
}
function similarity(a,b){
 if(!a||!b)return 0;if(a===b)return 1;
 const d=lev(a,b),max=Math.max(a.length,b.length);
 let score=1-d/max;
 if(a.includes(b)||b.includes(a))score=Math.max(score,Math.min(a.length,b.length)/max*.94);
 return score;
}
function find(query){
 const raw=(query||'').trim();
 // The protected photo is available only with its exact access code.
 const protectedStudent=STUDENTS.find(s=>s.code==='Rh1091365');
 if(protectedStudent && raw==='Rh1091365')return {s:protectedStudent,score:1};
 const q=norm(raw);
 const ranked=STUDENTS.filter(s=>s!==protectedStudent)
  .map(s=>({s,score:similarity(q,norm(s.name))})).sort((a,b)=>b.score-a.score);
 return ranked[0] && ranked[0].score>=.70 ? ranked[0] : null;
}
function reaction(freq=620,duration=.10){
 try{
  audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
  o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*1.35,t+duration);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+duration+.02);
 }catch(_){}
}
function startMusic(){
 if(musicStarted||!music)return;
 musicStarted=true;
 music.volume=.28;
 const p=music.play();
 if(p&&p.catch)p.catch(()=>{musicStarted=false;});
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(button){reaction(button.type==='submit'?700:560,.085);startMusic();}
},true);
function show(student){
 current=student;
 const photo=$('studentPhoto');
 photo.src='assets/'+student.file;photo.alt=student.name;
 $('studentName').textContent=student.name;
 const dedication=$('dedication');
 dedication.textContent=student.name==='راضیه هاشمی'
  ? 'از طرف برادرزادتان محمد مهدی معتمدی'
  : 'از طرف معلمتان سرکار خانم هاشمی';
 intro.hidden=true;result.hidden=false;hint.textContent='';
 window.scrollTo({top:0,behavior:'smooth'});
}
$('searchForm').addEventListener('submit',e=>{
 e.preventDefault();const value=input.value.trim();
 if(!value){input.focus();return;}
 const match=find(value);
 if(match){show(match.s);return;}
 hint.textContent='اسمت رو پیدا نکردم؛ املای نام رو بررسی کن.';
});
$('again').addEventListener('click',()=>{
 result.hidden=true;intro.hidden=false;input.value='';hint.textContent='';input.focus();
});
function snow(){
 const layer=$('snow'),src='assets/برفک.png';
 for(let i=0;i<30;i++){
  const flake=document.createElement('img');flake.className='flake';flake.src=src;flake.alt='';
  const size=7+Math.random()*22;
  flake.style.left=(Math.random()*100)+'%';flake.style.width=size+'px';flake.style.height=size+'px';
  flake.style.setProperty('--duration',(10+Math.random()*14)+'s');
  flake.style.setProperty('--delay',(-Math.random()*22)+'s');
  flake.style.setProperty('--drift',(-55+Math.random()*110)+'px');
  flake.style.setProperty('--opacity',(.2+Math.random()*.65).toFixed(2));
  layer.appendChild(flake);
 }
}
snow();
})();