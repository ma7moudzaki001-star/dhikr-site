// منطق الموقع: الرئيسية، الأذكار، المسبحة
const $=s=>document.querySelector(s),view=$('#view');
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mem={};
const load=(k,d)=>{try{const v=localStorage.getItem(k);if(v!==null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d};
const save=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const counts=()=>{const s=load('dhikr-counts',{});return s.day===today()?s:{day:today(),c:{}}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const cat=id=>ADHKAR.find(c=>c[0]===id);

function home(){
  const h=new Date().getHours(),now=h>=3&&h<15?['morning','أذكار الصباح']:['evening','أذكار المساء'];
  const last=load('quran-page',null);
  view.innerHTML=`<div class="grid">
  <a class="tile main" href="#${now[0]}">${now[1]}<small>وقتها الآن</small></a>
  <a class="tile" href="#quran">القرآن الكريم<small>١١٤ سورة</small></a>
  <a class="tile" href="#masbaha">المسبحة<small>عدّاد حر</small></a>
  <a class="tile" href="#prayer">مواقيت الصلاة<small>والأذان</small></a>
  <a class="tile" href="#duas">أهم الأدعية<small>قرآن وسنة</small></a>
  <a class="tile" href="#names">أسماء الله الحسنى<small>٩٩ اسمًا</small></a>
  <a class="tile" href="#hadith">الأحاديث<small>صحيحة</small></a>
  <a class="tile" href="#learn">تعلّم دينك<small>الأركان والوضوء والصلاة</small></a>
  <a class="tile" href="#seerah">السيرة النبوية<small>ﷺ</small></a>
  <a class="tile" href="#search">البحث<small>في الموقع كله</small></a>
  ${last?`<a class="tile" href="#page-${last}">تابع القراءة<small>صفحة ${ar(last)}</small></a>`:''}
  ${ADHKAR.filter(c=>c[0]!==now[0]).map(c=>`<a class="tile" href="#${c[0]}">${c[1]}<small>${ar(c[2].length)} ذكر</small></a>`).join('')}
  </div>`;
}

function dhikr(id){
  const [, title, list]=cat(id);
  const chips=['morning','evening'].includes(id)?'':`<div class="chips">${ADHKAR.slice(2).map(c=>`<a href="#${c[0]}" class="${c[0]===id?'on':''}">${c[1]}</a>`).join('')}</div>`;
  view.innerHTML=`${chips}<h2>${title}</h2><div class="bar"><i id="prog"></i></div>
  <div class="status"><span id="stat"></span><button class="link" id="resetAll">ابدأ من جديد</button></div>
  ${list.map((d,i)=>`<article class="dk" data-i="${i}">
   <p class="tx ${d.q?'q':''}">${esc(d.t)}</p>
   ${d.n?`<p class="note">${esc(d.n)}</p>`:''}
   ${d.s?`<details><summary>المصدر</summary>${esc(d.s)}</details>`:''}
   <div class="count"><button class="tap"></button><button class="mini">صفّر</button></div></article>`).join('')}`;
  const cards=[...view.querySelectorAll('.dk')];
  const paint=()=>{const s=counts();let done=0;
    cards.forEach((el,i)=>{const n=s.c[id+':'+i]||0,t=list[i].c,f=n>=t;done+=f;el.classList.toggle('done',f);
      el.querySelector('.tap').textContent=f?`تم ✓ (${ar(t)})`:`اضغط للعدّ  ${ar(n)} / ${ar(t)}`});
    $('#prog').style.width=done/list.length*100+'%';
    $('#stat').textContent=done===list.length?'أتممت الأذكار، تقبّل الله منك':`أتممت ${ar(done)} من ${ar(list.length)}`;};
  cards.forEach((el,i)=>{const k=id+':'+i;
    el.querySelector('.tap').onclick=()=>{const s=counts(),n=s.c[k]||0;if(n>=list[i].c)return;s.c[k]=n+1;save('dhikr-counts',s);paint();
      if(n+1===list[i].c){buzz(120);const nx=cards.slice(i+1).find(c=>!c.classList.contains('done'));if(nx)setTimeout(()=>nx.scrollIntoView({behavior:'smooth',block:'center'}),350)}else buzz(25)};
    el.querySelector('.mini').onclick=()=>{const s=counts();delete s.c[k];save('dhikr-counts',s);paint()};
  });
  $('#resetAll').onclick=()=>{const s=counts();list.forEach((_,i)=>delete s.c[id+':'+i]);save('dhikr-counts',s);paint();scrollTo(0,0)};
  paint();
}

const PHRASES=['سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','لَا إِلَهَ إِلَّا اللَّهُ','أَسْتَغْفِرُ اللَّهَ','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ'];
function masbaha(){
  const m=load('masbaha',{p:0,goal:33,n:{},all:0});
  view.innerHTML=`<div class="beads"><h2>المسبحة</h2>
  <select id="ph" aria-label="الذكر">${PHRASES.map((p,i)=>`<option value="${i}">${p}</option>`).join('')}</select>
  <label>الهدف <select id="goal">${[33,34,100,1000,0].map(g=>`<option value="${g}">${g?ar(g):'بدون حد'}</option>`).join('')}</select></label>
  <button id="big" aria-label="سبّح"></button><p id="info"></p><button class="mini" id="zero">صفّر العداد</button></div>`;
  $('#ph').value=m.p;$('#goal').value=m.goal;
  const paint=()=>{const n=m.n[m.p]||0;$('#big').textContent=ar(n);
    $('#info').textContent=(m.goal?`الدورات المكتملة: ${ar(Math.floor(n/m.goal))} | `:'')+`إجمالي تسبيحك: ${ar(m.all)}`;save('masbaha',m)};
  $('#big').onclick=()=>{m.n[m.p]=(m.n[m.p]||0)+1;m.all++;buzz(m.goal&&m.n[m.p]%m.goal===0?200:25);paint()};
  $('#ph').onchange=e=>{m.p=+e.target.value;paint()};
  $('#goal').onchange=e=>{m.goal=+e.target.value;paint()};
  $('#zero').onclick=()=>{m.n[m.p]=0;paint()};
  paint();
}

function route(){
  const h=location.hash.slice(1)||'home',pm=h.match(/^page-(\d+)$/),sm=h.match(/^surah-(\d+)$/);
  stopAudio();
  const extra={prayer:prayerPage,duas:duasPage,names:namesPage,hadith:hadithPage,search:searchPage};
  if(extra[h])extra[h]();
  else if(h==='learn'||LEARN.some(l=>l[0]===h))learnPage(h==='learn'?'learn-islam':h);
  else if(pm&&MUSHAF[pm[1]-1])showPage(+pm[1]);
  else if(sm&&SURAHS[sm[1]-1])showPage(SURAHS[sm[1]-1][3]);
  else if(h==='quran')quranIndex();else if(h==='masbaha')masbaha();
  else if(h==='adhkar')dhikr('sleep');else if(cat(h))dhikr(h);else home();
  const tab=h.startsWith('learn')?'learn':h==='seerah'?'seerah':pm||sm||h==='quran'?'quran':['home','morning','evening','masbaha','prayer','duas','names','hadith','search'].includes(h)?h:cat(h)||h==='adhkar'?'adhkar':'home';
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+tab));
  const on=$('#nav .on'),nv=$('#nav');if(on)nv.scrollBy({left:on.getBoundingClientRect().left+on.offsetWidth/2-innerWidth/2});
  scrollTo(0,0);
}
addEventListener('hashchange',route);

const root=document.documentElement;
let theme=load('theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),fs=load('font-scale',1);
const look=()=>{setTimeout(()=>window.fitPage&&fitPage(),0);root.dataset.theme=theme;root.style.setProperty('--fs',fs);$('#dark').textContent=theme==='dark'?'الوضع النهاري':'الوضع الليلي'};
$('#dark').onclick=()=>{theme=theme==='dark'?'light':'dark';save('theme',theme);look()};
$('#bigger').onclick=()=>{fs=Math.min(1.8,+(fs+.1).toFixed(1));save('font-scale',fs);look()};
$('#smaller').onclick=()=>{fs=Math.max(.8,+(fs-.1).toFixed(1));save('font-scale',fs);look()};
look();initPrayer();route();
