// تلاوة صفحة المصحف آيةً آية مع اختيار القارئ
// الصوت من everyayah.com (ومصطفى إسماعيل: السور الناقصة من ملف السورة الكامل على quranicaudio.com)
const RECITERS=[
  ['محمد صديق المنشاوي','Minshawy_Murattal_128kbps'],
  ['عبد الباسط عبد الصمد','Abdul_Basit_Murattal_192kbps'],
  ['محمود خليل الحصري','Husary_128kbps'],
  ['مصطفى إسماعيل','Mustafa_Ismail_48kbps'],
  ['محمود علي البنا','mahmoud_ali_al_banna_32kbps'],
  ['مشاري راشد العفاسي','Alafasy_128kbps'],
  ['عبد الرحمن السديس','Abdurrahmaan_As-Sudais_192kbps'],
  ['ياسر الدوسري','Yasser_Ad-Dussary_128kbps'],
  ['ماهر المعيقلي','MaherAlMuaiqly128kbps']
];
const player=new Audio();
let queue=[],qi=0,playing=false,segEnd=null;
const three=n=>String(n).padStart(3,'0');

// قائمة مقاطع الصفحة: كل مقطع {s,a,url,start,end}
function pageTracks(n,folder){
  const seen=new Set(),out=[];
  MUSHAF[n-1].filter(Array.isArray).forEach(l=>l.forEach(([,,s,a])=>{
    const k=s+':'+a;if(seen.has(k))return;seen.add(k);
    const times=folder.startsWith('Mustafa')&&MUSTAFA_TIMES[s];
    if(times){
      const t=times[a-1];
      out.push({s,a,url:`https://download.quranicaudio.com/quran/mostafa_ismaeel/${three(s)}.mp3`,start:a===1?0:t[0]/1000,end:t[1]/1000});
    }else{
      const base=`https://everyayah.com/data/`;
      if(a===1&&s!==1&&s!==9)out.push({s,a,url:`${base}${folder}/001001.mp3`}); // البسملة
      out.push({s,a,url:`${base}${folder}/${three(s)}${three(a)}.mp3`});
    }
  }));
  return out;
}

function markPlaying(){
  const t=queue[qi],k=t?t.s+':'+t.a:'';
  document.querySelectorAll('.w').forEach(w=>w.classList.toggle('playing',playing&&w.dataset.k===k));
  const b=document.querySelector('#play');if(b)b.textContent=playing?'⏸ إيقاف مؤقت':'▶ تشغيل التلاوة';
  const st=document.querySelector('#astat');if(st&&t)st.textContent=playing?`سورة ${SURAHS[t.s-1][0]} - آية ${ar(t.a)}`:'';
}

function playAt(i){
  qi=i;const t=queue[i];playing=true;segEnd=t.end??null;
  const start=()=>{player.play().catch(audioError)};
  if(t.start!==undefined){
    if(player.src===t.url&&player.readyState>0){
      if(Math.abs(player.currentTime-t.start)>0.6)player.currentTime=t.start;start();
    }else{player.src=t.url;player.onloadedmetadata=()=>{player.onloadedmetadata=null;player.currentTime=t.start;start()}}
  }else{player.src=t.url;start()}
  markPlaying();
}
function nextTrack(){
  if(qi+1<queue.length)return playAt(qi+1);
  stopAudio();
  // الانتقال التلقائي للصفحة التالية
  if(load('auto-next',true)&&currentPage<604){sessionStorage.setItem('autoplay','1');location.hash='page-'+(currentPage+1)}
}
function stopAudio(){playing=false;segEnd=null;player.pause();markPlaying()}
function audioError(e){
  if(e&&e.name==='AbortError')return;
  stopAudio();const st=document.querySelector('#astat');if(st)st.textContent='تعذّر تشغيل الصوت، تأكد من الإنترنت أو جرّب قارئًا آخر';
}
player.onended=()=>{if(playing)nextTrack()};
player.onerror=()=>{if(playing)audioError()};
player.ontimeupdate=()=>{if(playing&&segEnd!==null&&player.currentTime>=segEnd){
  const nx=queue[qi+1];
  if(nx&&nx.url===queue[qi].url){qi++;segEnd=nx.end;markPlaying()}else{player.pause();nextTrack()}
}};

function mountPlayer(n){
  stopAudio();
  const sel=load('reciter',0);
  const bar=document.createElement('div');bar.className='abar';
  bar.innerHTML=`<select id="reciter" aria-label="القارئ">${RECITERS.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join('')}</select>
   <button class="play" id="play">▶ تشغيل التلاوة</button><button class="mini" id="stop">⏹</button>
   <label><input type="checkbox" id="auto"> تقليب تلقائي</label><small id="astat"></small>`;
  document.querySelector('.page').before(bar);
  const rec=bar.querySelector('#reciter');rec.value=sel;
  const build=()=>{queue=pageTracks(n,RECITERS[+rec.value][1]);qi=0};
  build();
  bar.querySelector('#auto').checked=load('auto-next',true);
  bar.querySelector('#auto').onchange=e=>save('auto-next',e.target.checked);
  rec.onchange=()=>{const was=playing;stopAudio();save('reciter',+rec.value);build();if(was)playAt(0)};
  bar.querySelector('#play').onclick=()=>{
    if(playing){playing=false;player.pause();markPlaying()}
    else if(player.src===queue[qi].url&&player.currentTime>0&&!player.ended){playing=true;player.play().catch(audioError);markPlaying()}
    else playAt(qi);
  };
  bar.querySelector('#stop').onclick=()=>{stopAudio();qi=0;player.removeAttribute('src')};
  try{if(sessionStorage.getItem('autoplay')){sessionStorage.removeItem('autoplay');playAt(0)}}catch(e){}
}
